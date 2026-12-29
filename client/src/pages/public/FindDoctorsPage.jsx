import { useDeferredValue } from 'react';
import { useSearchParams } from 'react-router';
import { listDepartments, searchDoctors } from '../../api/clinic.js';
import { DoctorCard } from '../../components/doctors/DoctorCard.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, Loaded } from '../../components/ui/Feedback.jsx';
import { Input, Select } from '../../components/ui/Field.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { MAX_BOOKING_DAYS_AHEAD } from '../../utils/constants.js';
import { addDays, today } from '../../utils/dates.js';

export default function FindDoctorsPage() {
  // Filters live in the address, so a search can be shared or bookmarked.
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get('search') ?? '',
    department: params.get('department') ?? '',
    date: params.get('date') ?? '',
  };
  const search = useDeferredValue(filters.search);

  const departments = useFetch(listDepartments);
  const doctors = useFetch(() => searchDoctors({ ...filters, search }), [search, filters.department, filters.date]);

  const setFilter = (event) => {
    const { name, value } = event.target;
    setParams((current) => {
      if (value) current.set(name, value);
      else current.delete(name);
      return current;
    }, { replace: true });
  };

  return (
    <>
      <PageHeader title="Find a doctor" />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Input label="Name" name="search" type="search" value={filters.search} onChange={setFilter} />
        <Select label="Department" name="department" value={filters.department} onChange={setFilter}
          placeholder="All departments"
          options={(departments.data ?? []).map(({ _id, name }) => ({ value: _id, label: name }))} />
        <Input label="Free on" name="date" type="date" value={filters.date} onChange={setFilter}
          min={today()} max={addDays(today(), MAX_BOOKING_DAYS_AHEAD)} />
      </div>

      <Loaded request={doctors}>
        {(list) =>
          list.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((doctor) => (
                <DoctorCard key={doctor._id} doctor={doctor}
                  bookingLink={`/doctors/${doctor._id}${filters.date ? `?date=${filters.date}` : ''}`} />
              ))}
            </ul>
          ) : (
            <EmptyState title="No doctors match your search">
              <Button variant="secondary" onClick={() => setParams({})}>Show all doctors</Button>
            </EmptyState>
          )
        }
      </Loaded>
    </>
  );
}
