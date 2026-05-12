import { PageHeader } from "@/components/ui/page-header";
import { listClasses, listSubjects, listTeachers, listTimetableForClass } from "@/lib/supabase/queries";
import { TimetableClassPicker } from "./timetable-picker";
import { AddSlotDialog } from "@/components/admin/add-slot-dialog";
import { SlotList } from "@/components/admin/slot-list";

interface SearchParams {
  classId?: string;
}

export default async function AdminTimetablePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [classes, teachers, subjects] = await Promise.all([
    listClasses(),
    listTeachers(),
    listSubjects(),
  ]);
  const activeClassId = params.classId ?? classes[0]?.id ?? "";
  const slots = activeClassId ? await listTimetableForClass(activeClassId) : [];

  return (
    <>
      <PageHeader
        title="Timetable"
        description="Weekly schedule by class section. Add or remove slots below."
        actions={
          classes.length && teachers.length && subjects.length ? (
            <AddSlotDialog
              classes={classes}
              subjects={subjects}
              teachers={teachers}
              defaultClassId={activeClassId}
            />
          ) : null
        }
      />
      <TimetableClassPicker
        classes={classes}
        teachers={teachers}
        subjects={subjects}
        slots={slots}
        activeClassId={activeClassId}
      />
      <SlotList slots={slots} subjects={subjects} teachers={teachers} classes={classes} />
    </>
  );
}
