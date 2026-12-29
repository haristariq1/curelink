import { Link } from 'react-router';
import { listDepartments } from '../../api/clinic.js';
import { homeFor } from '../../components/layout/navigation.js';
import { QueueLine } from '../../components/queue/QueueLine.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Loaded } from '../../components/ui/Feedback.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';

const STEPS = [
  { title: 'Choose a doctor and time', text: 'You only see times that are really free, so two people never get the same one.' },
  { title: 'Watch the queue from home', text: 'See how many people are ahead and about how long is left.' },
  { title: 'Keep every prescription', text: 'What the doctor writes is saved in your account, ready for the next visit.' },
];

function QueueExample() {
  return (
    <Card className="p-6 sm:p-8">
      <p className="text-sm text-muted">Example of a live queue</p>
      <p className="mt-1 mb-6 text-2xl font-bold">3 people ahead of you</p>
      <QueueLine peopleAhead={3} />
      <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
        About 1 hour left. Leave home when it suits you.
      </p>
    </Card>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const departments = useFetch(listDepartments);

  return (
    <div className="space-y-20 py-4 sm:py-10">
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">See your doctor, skip the waiting room</h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            Book a clinic appointment online, then follow your place in the queue live and arrive just in time.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/doctors">Find a doctor</Button>
            {user
              ? <Button variant="secondary" to={homeFor(user)}>Go to my page</Button>
              : <Button variant="secondary" to="/register">Create account</Button>}
          </div>
        </div>
        <QueueExample />
      </section>

      <section>
        <h2 className="text-2xl font-bold tracking-tight">How a visit works</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="border-t-2 border-brand pt-4">
              <h3 className="font-semibold">{index + 1}. {title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold tracking-tight">Departments</h2>
        <Loaded request={departments}>
          {(list) => (
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {list.map(({ _id, name, description }) => (
                <li key={_id} className="border-b border-line">
                  <Link to={`/doctors?department=${_id}`} className="block py-4 hover:text-brand">
                    <span className="font-semibold">{name}</span>
                    <span className="block text-sm text-muted">{description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Loaded>
      </section>
    </div>
  );
}
