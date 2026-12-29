import type { AppointmentView } from "@/lib/dashboard";

/**
 * Glass Studio board lanes.
 *
 * The backend only knows five appointment statuses: pending, confirmed,
 * completed, cancelled and no-show (see API.md — PATCH /appointments/:id/status).
 * It has no "checked in" or "in progress" state, so the three visual lanes map
 * honestly onto what the API can store:
 *
 *   Upcoming  → pending, confirmed            (nothing has started yet)
 *   In care   → confirmed + a session-only    (the visit has been started in this
 *               "started" marker; no API      browser tab; this is a UI-only
 *               status exists to persist it)   marker, never sent to the server)
 *   Done      → completed, cancelled, no-show
 *
 * Dragging to Done PATCHes status=completed. Dragging back to Upcoming PATCHes
 * status=confirmed and clears the started marker. Dragging to In care PATCHes
 * pending → confirmed if needed, then sets the local marker.
 */

export type LaneId = "upcoming" | "incare" | "done";

export interface BoardLaneDef {
  id: LaneId;
  label: string;
  hint: string;
}

export const BOARD_LANES: BoardLaneDef[] = [
  { id: "upcoming", label: "Upcoming", hint: "Pending or confirmed" },
  { id: "incare", label: "In care", hint: "Visit started" },
  { id: "done", label: "Done", hint: "Completed, cancelled or no-show" },
];

const DONE_STATUSES = ["completed", "cancelled", "no-show"];

export function isDoneStatus(status: string): boolean {
  return DONE_STATUSES.includes((status || "").toLowerCase());
}

export function laneFor(appointment: AppointmentView, started: boolean): LaneId {
  if (isDoneStatus(appointment.status)) return "done";
  if (started) return "incare";
  return "upcoming";
}

/**
 * What backend status should be stored when a card is dropped on a lane?
 * Returns null when no PATCH is needed.
 */
export function statusForLane(
  lane: LaneId,
  currentStatus: string
): { patch: string | null; started: boolean } {
  const current = (currentStatus || "").toLowerCase();
  switch (lane) {
    case "done":
      return { patch: current === "completed" ? null : "completed", started: false };
    case "incare":
      // "Start visit": a pending booking becomes confirmed; confirmed stays as is.
      return { patch: current === "pending" ? "confirmed" : null, started: true };
    case "upcoming":
    default:
      // Back out of Done: restore to confirmed; clear the started marker.
      return {
        patch: current === "pending" || current === "confirmed" ? null : "confirmed",
        started: false,
      };
  }
}
