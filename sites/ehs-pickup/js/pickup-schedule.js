// Upcoming demo pickup windows, worked out from the visitor's clock.
// Pickups are offered on the next four Tuesdays and Thursdays, excluding today.

import { formatIsoDate, localIsoDate } from "./page-dom.js";

export class PickupSchedule {
  /**
   * Weekdays with pickups: Tuesday (2) and Thursday (4).
   */
  static OPEN_DAYS = [2, 4];

  /**
   * Pickup slots per window.
   */
  static CAPACITY = 4;

  /**
   * Window time range.
   */
  static TIME = "09:00-12:00";

  /**
   * Pickup location.
   */
  static LOCATION = "Marrow Point Makerspace, Loading Dock B";

  /**
   * The next pickup windows after today.
   *
   * :param now: The visitor's clock.
   * :param count: How many windows to return. Defaults to four.
   * :return: Windows with id, date, dateLabel, weekday, time, location and slotsLeft.
   */
  static upcoming(now = new Date(), count = 4) {
    const windows = [];
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (let offset = 1; offset <= 30 && windows.length < count; offset += 1) {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
      if (!PickupSchedule.OPEN_DAYS.includes(day.getDay())) {
        continue;
      }
      const date = localIsoDate(day);
      const reserved = (day.getDate() + day.getMonth()) % 3;
      windows.push({
        id: `win-${date}`,
        date,
        dateLabel: formatIsoDate(date),
        weekday: day.toLocaleDateString("en-US", { weekday: "long" }),
        time: PickupSchedule.TIME,
        location: PickupSchedule.LOCATION,
        slotsTotal: PickupSchedule.CAPACITY,
        slotsLeft: PickupSchedule.CAPACITY - reserved,
      });
    }
    return windows;
  }

  /**
   * Find one upcoming window by id.
   *
   * :param id: The window id, such as "win-2027-01-05".
   * :param now: The visitor's clock.
   * :return: The window, or null.
   */
  static find(id, now = new Date()) {
    return PickupSchedule.upcoming(now).find((window) => window.id === id) || null;
  }

  /**
   * Today's date as an ISO string and a weekday label.
   *
   * :param now: The visitor's clock.
   * :return: The date facts.
   */
  static today(now = new Date()) {
    const iso = localIsoDate(now);
    return { iso, label: formatIsoDate(iso) };
  }
}
