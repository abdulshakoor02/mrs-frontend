"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { Check, Play } from "lucide-react";
import { api } from "@/lib/api";
import {
  statusClasses,
  statusLabel,
  type AppointmentView,
} from "@/lib/dashboard";
import {
  BOARD_LANES,
  laneFor,
  statusForLane,
  type LaneId,
} from "@/lib/board";

interface AppointmentBoardProps {
  appointments: AppointmentView[];
  /** Called after a status PATCH succeeds, with the updated appointment. */
  onAppointmentChange?: (updated: AppointmentView) => void;
  /** Show the date above the time for non-today lists (appointments page). */
  showDate?: boolean;
}

const LANE_TINT: Record<LaneId, string> = {
  upcoming:
    "bg-[linear-gradient(180deg,rgba(255,255,255,0.5),rgba(255,255,255,0.28))]",
  incare:
    "bg-[linear-gradient(180deg,rgba(214,240,228,0.55),rgba(255,255,255,0.28))]",
  done: "bg-[linear-gradient(180deg,rgba(255,255,255,0.42),rgba(226,238,232,0.3))]",
};

const COLUMN_CLASS =
  "flex min-h-[240px] flex-col gap-2 rounded-[24px] border border-white/60 p-3 " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_18px_34px_-26px_rgba(10,50,42,0.55)] " +
  "backdrop-blur-[22px] backdrop-saturate-[1.55]";

const CHIP_CLASS =
  "relative overflow-hidden rounded-[18px] border border-white/70 p-3 text-left " +
  "bg-white/68 backdrop-blur-[18px] backdrop-saturate-[1.5] " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_20px_-16px_rgba(10,50,42,0.5)] " +
  "transition-[transform,box-shadow,border-color] duration-200";

function ChipBody({
  appointment,
  showDate,
  dragging,
}: {
  appointment: AppointmentView;
  showDate?: boolean;
  dragging?: boolean;
}) {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(255,255,255,0.7),transparent_42%)] opacity-75"
      />
      <span className="relative z-[1] block">
        <span className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tabular-nums text-primary">
            {showDate && appointment.date
              ? `${new Date(appointment.date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })} · `
              : ""}
            {appointment.timeStart || "—"}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusClasses(
              appointment.status
            )}`}
          >
            <span aria-hidden className="h-1 w-1 rounded-full bg-current" />
            {statusLabel(appointment.status)}
          </span>
        </span>
        <span className="mt-2 flex items-center gap-2">
          <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-accent-tint text-[10px] font-semibold text-primary">
            {appointment.patientInitials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-bold text-on-surface">
              {appointment.patientName}
            </span>
            <span className="block truncate text-[10.5px] text-on-neutral">
              {appointment.reason}
            </span>
          </span>
        </span>
      </span>
      {dragging && (
        <span className="relative z-[1] mt-2 block text-[10px] font-semibold text-primary">
          Drop on a lane to update status
        </span>
      )}
    </>
  );
}

function DraggableChip({
  appointment,
  lane,
  showDate,
  onAction,
  busy,
}: {
  appointment: AppointmentView;
  lane: LaneId;
  showDate?: boolean;
  onAction: (id: string, lane: LaneId) => void;
  busy: string | null;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: appointment.id,
    data: { lane },
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      aria-roledescription="draggable appointment"
      aria-label={`${appointment.patientName}, ${appointment.timeStart || "no time"}, ${statusLabel(
        appointment.status
      )}. Use space to pick up, arrow keys to move between lanes, space to drop.`}
      className={`${CHIP_CLASS} cursor-grab touch-manipulation hover:-translate-y-0.5 hover:border-white/95 hover:shadow-[inset_0_1px_0_#fff,0_20px_34px_-20px_rgba(10,50,42,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        isDragging ? "rotate-[-1.5deg] scale-[0.98] opacity-50" : ""
      }`}
      data-appt-id={appointment.id}
    >
      <ChipBody appointment={appointment} showDate={showDate} dragging={isDragging} />
      <div className="relative z-[1] mt-2 flex items-center justify-between gap-2">
        <span className="text-[10px] text-on-neutral">
          {appointment.doctorName && lane !== "done" ? appointment.doctorName : ""}
        </span>
        <span className="flex items-center gap-1">
          {lane === "upcoming" && (
            <ActionButton
              label="Start visit"
              icon={<Play size={11} aria-hidden />}
              busy={busy === appointment.id}
              onClick={() => onAction(appointment.id, "incare")}
            />
          )}
          {lane === "incare" && (
            <ActionButton
              label="Complete"
              icon={<Check size={11} aria-hidden />}
              busy={busy === appointment.id}
              onClick={() => onAction(appointment.id, "done")}
            />
          )}
          {lane === "done" && appointment.status === "completed" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
              <Check size={11} aria-hidden /> Done
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

function ActionButton({
  label,
  icon,
  busy,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  busy?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="inline-flex h-7 items-center gap-1 rounded-full bg-[linear-gradient(180deg,#1b6353,#14574a)] px-2.5 text-[10px] font-semibold text-primary-foreground shadow-[0_6px_14px_-8px_rgba(20,87,74,0.75)] transition-transform hover:-translate-y-px disabled:opacity-50"
    >
      {icon}
      {busy ? "…" : label}
    </button>
  );
}

function LaneColumn({
  lane,
  label,
  hint,
  count,
  children,
}: {
  lane: LaneId;
  label: string;
  hint: string;
  count: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `lane:${lane}`, data: { lane } });
  return (
    <section
      ref={setNodeRef}
      aria-label={`${label} lane`}
      className={`${COLUMN_CLASS} ${LANE_TINT[lane]} ${
        isOver ? "outline outline-2 outline-dashed outline-primary/55" : ""
      }`}
      data-lane={lane}
    >
      <header className="flex items-center justify-between gap-2 px-1.5 pb-1">
        <div>
          <h3 className="font-display text-[13px] font-extrabold tracking-tight text-on-surface">
            {label}
          </h3>
          <p className="text-[10px] text-on-neutral">{hint}</p>
        </div>
        <span
          aria-label={`${count} appointment${count === 1 ? "" : "s"}`}
          className="rounded-full border border-white/80 bg-white/72 px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-primary shadow-[0_4px_10px_-6px_rgba(10,50,42,0.35)]"
        >
          {count}
        </span>
      </header>
      <div
        className={`flex flex-1 flex-col gap-2 rounded-[16px] p-0.5 transition-colors ${
          isOver ? "bg-[rgba(63,143,123,0.14)]" : ""
        }`}
      >
        {children}
      </div>
    </section>
  );
}

export default function AppointmentBoard({
  appointments,
  onAppointmentChange,
  showDate = false,
}: AppointmentBoardProps) {
  const [started, setStarted] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [local, setLocal] = useState<AppointmentView[] | null>(null);

  const list = local ?? appointments;

  const lanes = useMemo(() => {
    const grouped: Record<LaneId, AppointmentView[]> = {
      upcoming: [],
      incare: [],
      done: [],
    };
    for (const a of list) grouped[laneFor(a, started.has(a.id))].push(a);
    for (const id of Object.keys(grouped) as LaneId[]) {
      grouped[id].sort((a, b) => {
        const da = a.dateKey || "";
        const db = b.dateKey || "";
        if (da !== db) return da.localeCompare(db);
        return (a.timeStart || "").localeCompare(b.timeStart || "");
      });
    }
    return grouped;
  }, [list, started]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const active = activeId ? list.find((a) => a.id === activeId) ?? null : null;

  const applyMove = useCallback(
    async (id: string, lane: LaneId) => {
      const current = (local ?? appointments).find((a) => a.id === id);
      if (!current) return;
      const { patch, started: markStarted } = statusForLane(lane, current.status);
      const wasStarted = started.has(id);
      if (!patch && markStarted === wasStarted) return;

      setBusy(id);
      setError(null);

      // optimistic update
      const previous = local ?? appointments;
      setLocal(
        previous.map((a) =>
          a.id === id ? { ...a, status: (patch ?? a.status) as AppointmentView["status"] } : a
        )
      );
      setStarted((prev) => {
        const next = new Set(prev);
        if (markStarted) next.add(id);
        else next.delete(id);
        return next;
      });

      if (patch) {
        try {
          await api.patch(`/appointments/${id}/status`, { status: patch });
          const updated = { ...current, status: patch as AppointmentView["status"] };
          onAppointmentChange?.(updated);
        } catch {
          // rollback
          setLocal(previous);
          setStarted((prev) => {
            const next = new Set(prev);
            if (wasStarted) next.add(id);
            else next.delete(id);
            return next;
          });
          setError("Could not update the appointment. Please try again.");
        }
      } else {
        onAppointmentChange?.({
          ...current,
          status: current.status,
        });
      }
      setBusy(null);
    },
    [appointments, local, onAppointmentChange, started]
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active: dragged, over } = event;
    if (!over) return;
    const laneId = over.data.current?.lane as LaneId | undefined;
    if (!laneId) return;
    void applyMove(String(dragged.id), laneId);
  };

  const announcements: Announcements = {
    onDragStart: ({ active: a }) => {
      const appt = list.find((x) => x.id === String(a.id));
      return appt ? `Picked up ${appt.patientName}.` : "Picked up appointment.";
    },
    onDragOver: ({ over }) => {
      const laneId = over?.data.current?.lane as LaneId | undefined;
      const lane = BOARD_LANES.find((l) => l.id === laneId);
      return lane ? `Over the ${lane.label} lane.` : "Not over a lane.";
    },
    onDragEnd: ({ over }) => {
      const laneId = over?.data.current?.lane as LaneId | undefined;
      const lane = BOARD_LANES.find((l) => l.id === laneId);
      return lane ? `Dropped in ${lane.label}.` : "Dropped outside a lane.";
    },
    onDragCancel: () => "Move cancelled.",
  };

  return (
    <div>
      {error && (
        <div
          role="alert"
          className="mb-3 rounded-2xl border border-danger/30 bg-danger-tint px-4 py-2.5 text-xs font-medium text-danger-text"
        >
          {error}
        </div>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
        accessibility={{ announcements }}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {BOARD_LANES.map((lane) => (
            <LaneColumn
              key={lane.id}
              lane={lane.id}
              label={lane.label}
              hint={lane.hint}
              count={lanes[lane.id].length}
            >
              {lanes[lane.id].length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/70 px-3 py-6 text-center text-[11px] text-on-neutral">
                  Nothing here yet
                </p>
              ) : (
                lanes[lane.id].map((appointment) => (
                  <DraggableChip
                    key={appointment.id}
                    appointment={appointment}
                    lane={lane.id}
                    showDate={showDate}
                    onAction={(id, target) => void applyMove(id, target)}
                    busy={busy}
                  />
                ))
              )}
            </LaneColumn>
          ))}
        </div>
        <DragOverlay dropAnimation={null}>
          {active ? (
            <div className={`${CHIP_CLASS} w-[280px] rotate-[-1.5deg] opacity-95 shadow-2xl`}>
              <ChipBody appointment={active} showDate={showDate} dragging />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
