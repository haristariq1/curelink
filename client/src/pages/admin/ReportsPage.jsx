import { useState } from 'react';
import { getReport } from '../../api/clinic.js';
import { BarList } from '../../components/reports/BarList.jsx';
import { DailyChart } from '../../components/reports/DailyChart.jsx';
import { StatTile } from '../../components/reports/StatTile.jsx';
import { Loaded } from '../../components/ui/Feedback.jsx';
import { Input } from '../../components/ui/Field.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { STATUS_LABELS } from '../../utils/constants.js';
import { addDays, listDays, today } from '../../utils/dates.js';

function withEmptyDays(byDay, { from, to }) {
  const counts = new Map(byDay.map(({ label, count }) => [label, count]));
  return listDays(from, to).map((date) => ({ date, count: counts.get(date) ?? 0 }));
}

export default function ReportsPage() {
  const [range, setRange] = useState({ from: addDays(today(), -29), to: today() });
  // The range travels with the answer, so the chart never mixes new dates with old numbers.
  const request = useFetch(async () => ({ ...(await getReport(range)), range }), [range.from, range.to]);

  const setDate = (event) => {
    const { name, value } = event.target;
    if (value) setRange((current) => ({ ...current, [name]: value }));
  };

  return (
    <>
      <PageHeader title="Reports">
        <Input label="From" name="from" type="date" max={range.to} value={range.from} onChange={setDate} />
        <Input label="To" name="to" type="date" min={range.from} max={addDays(range.from, 365)} value={range.to} onChange={setDate} />
      </PageHeader>
      <Loaded request={request}>
        {(report) => (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatTile label="Appointments in this period" value={report.totals.appointments} />
              <StatTile label="Patients registered" value={report.totals.patients} />
              <StatTile label="Doctors" value={report.totals.doctors} />
              <StatTile label="Departments" value={report.totals.departments} />
            </div>
            <DailyChart days={withEmptyDays(report.byDay, report.range)} />
            <div className="grid items-start gap-4 lg:grid-cols-3">
              <BarList title="By outcome"
                items={Object.entries(STATUS_LABELS).map(([status, label]) => ({ label, count: report.byStatus[status] ?? 0 }))} />
              <BarList title="By department" items={report.byDepartment} />
              <BarList title="By doctor" items={report.byDoctor} />
            </div>
          </div>
        )}
      </Loaded>
    </>
  );
}
