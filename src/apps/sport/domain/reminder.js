// Rappel récurrent au format agenda (.ics) : il sonne même application fermée.
export function reminderFile(days, time, today) {
  const start = today.replaceAll('-', '') + 'T' + time.replace(':', '') + '00'
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HomeStation//FR', 'BEGIN:VEVENT',
    `UID:${start}-homestation`, `DTSTAMP:${start}Z`, `DTSTART:${start}`, 'DURATION:PT30M',
    `RRULE:FREQ=WEEKLY;BYDAY=${days.join(',')}`, 'SUMMARY:Séance de sport',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:C’est l’heure de votre séance', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}
