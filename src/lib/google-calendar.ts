import { google } from "googleapis"

const SCOPES = ["https://www.googleapis.com/auth/calendar"]

// Retrieve Google Calendar client if configured
function getCalendarClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const privateKey = process.env.GOOGLE_PRIVATE_KEY
  const calendarId = process.env.GOOGLE_CALENDAR_ID

  if (!email || !privateKey || !calendarId) {
    console.warn("[google-calendar] Google Calendar environment variables are missing.")
    return null
  }

  // Format private key properly to handle newlines
  const formattedKey = privateKey.replace(/\\n/g, "\n")

  try {
    const jwtClient = new google.auth.JWT(
      email,
      undefined,
      formattedKey,
      SCOPES
    )
    return google.calendar({ version: "v3", auth: jwtClient })
  } catch (err) {
    console.error("[google-calendar] Failed to initialize JWT client:", err)
    return null
  }
}

/**
 * Converts a slot time (e.g., "09:00 AM") and date (e.g., "29/06/2026") into
 * Date objects for start and end in IST (India Standard Time).
 */
export function getSlotTimeRange(dateStr: string, timeStr: string) {
  // dateStr format: dd/MM/yyyy
  const [day, month, year] = dateStr.split("/").map(Number)
  
  // timeStr format: "09:00 AM"
  const match = timeStr.match(/^(\d{2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) {
    throw new Error(`Invalid time slot format: ${timeStr}`)
  }
  
  let [_, hoursStr, minutesStr, ampm] = match
  let hours = parseInt(hoursStr, 10)
  const minutes = parseInt(minutesStr, 10)

  if (ampm.toUpperCase() === "PM" && hours < 12) {
    hours += 12
  }
  if (ampm.toUpperCase() === "AM" && hours === 12) {
    hours = 0
  }

  // Treat as Indian Standard Time (UTC+5:30)
  // Create Date object in local time and construct ISO string with offset
  const dateObj = new Date(year, month - 1, day, hours, minutes)
  
  const start = new Date(dateObj)
  const end = new Date(dateObj.getTime() + 60 * 60 * 1000) // 1-hour slot

  return { start, end }
}

/**
 * Fetch calendar events for a specific date and determine which slots are booked
 * on Google Calendar.
 */
export async function getBookedSlotsFromCalendar(dateStr: string, availableSlots: readonly string[]): Promise<string[]> {
  const calendar = getCalendarClient()
  const calendarId = process.env.GOOGLE_CALENDAR_ID

  if (!calendar || !calendarId) {
    return []
  }

  try {
    // Determine the start and end of the day in IST
    const [day, month, year] = dateStr.split("/").map(Number)
    
    // We search the full 24 hours of that day in Indian Standard Time (UTC+5:30)
    // Start: YYYY-MM-DDT00:00:00+05:30
    // End: YYYY-MM-DDT23:59:59+05:30
    const timeMin = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - 5.5 * 60 * 60 * 1000).toISOString()
    const timeMax = new Date(Date.UTC(year, month - 1, day, 23, 59, 59) - 5.5 * 60 * 60 * 1000).toISOString()

    const response = await calendar.events.list({
      calendarId,
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: "startTime",
    })

    const events = response.data.items || []
    const booked: string[] = []

    for (const slot of availableSlots) {
      const { start: slotStart, end: slotEnd } = getSlotTimeRange(dateStr, slot)

      // Check if any calendar event overlaps with this slot
      const isOverlap = events.some((event) => {
        const eventStartStr = event.start?.dateTime || event.start?.date
        const eventEndStr = event.end?.dateTime || event.end?.date

        if (!eventStartStr || !eventEndStr) return false

        const eventStart = new Date(eventStartStr)
        const eventEnd = new Date(eventEndStr)

        // Overlap if: slotStart < eventEnd && eventStart < slotEnd
        return slotStart < eventEnd && eventStart < slotEnd
      })

      if (isOverlap) {
        booked.push(slot)
      }
    }

    return booked
  } catch (error) {
    console.error("[google-calendar] Error fetching calendar events:", error)
    return []
  }
}

/**
 * Create a new event on Google Calendar for a booking.
 */
export async function createCalendarEvent(params: {
  fullName: string
  email: string
  phone: string
  caseType: string
  caseDescription: string
  dateStr: string
  timeStr: string
  consultationType: string
}) {
  const calendar = getCalendarClient()
  const calendarId = process.env.GOOGLE_CALENDAR_ID

  if (!calendar || !calendarId) {
    console.warn("[google-calendar] Skipping Google Calendar event creation (not configured)")
    return null
  }

  try {
    const { start, end } = getSlotTimeRange(params.dateStr, params.timeStr)

    const description = `
Client Name: ${params.fullName}
Email: ${params.email}
Phone: ${params.phone}
Consultation Type: ${params.consultationType}
Case Type: ${params.caseType}

Description:
${params.caseDescription}
    `.trim()

    const response = await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: `Appointment & Hearing: ${params.fullName} (${params.caseType})`,
        description,
        start: {
          dateTime: start.toISOString(),
          timeZone: "Asia/Kolkata",
        },
        end: {
          dateTime: end.toISOString(),
          timeZone: "Asia/Kolkata",
        },
        attendees: [{ email: params.email }],
      },
    })

    return response.data
  } catch (error) {
    console.error("[google-calendar] Error creating calendar event:", error)
    return null
  }
}
