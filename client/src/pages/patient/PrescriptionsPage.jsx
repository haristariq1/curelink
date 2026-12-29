import { listMyRecords } from '../../api/appointments.js';
import { RecordCard } from '../../components/records/RecordCard.jsx';
import { EmptyState, Loaded } from '../../components/ui/Feedback.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useFetch } from '../../hooks/useFetch.js';

export default function PrescriptionsPage() {
  const request = useFetch(listMyRecords);
  return (
    <>
      <PageHeader title="Prescriptions" description="Everything your doctors have written for you, newest first." />
      <Loaded request={request}>
        {(records) =>
          records.length > 0 ? (
            <div className="grid items-start gap-4 md:grid-cols-2">
              {records.map((record) => <RecordCard key={record._id} record={record} />)}
            </div>
          ) : (
            <EmptyState title="No prescriptions yet">They appear here after a visit.</EmptyState>
          )
        }
      </Loaded>
    </>
  );
}
