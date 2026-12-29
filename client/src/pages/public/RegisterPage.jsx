import { Link, useLocation } from 'react-router';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ErrorMessage } from '../../components/ui/Feedback.jsx';
import { Input } from '../../components/ui/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useForm } from '../../hooks/useForm.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const { state } = useLocation();
  const { values, field } = useForm({ name: '', email: '', phone: '', password: '' });
  const { run, busy, error } = useAction(() => register(values));

  const submit = (event) => {
    event.preventDefault();
    run();
  };

  return (
    <Card className="mx-auto max-w-md sm:p-8">
      <h1 className="text-2xl font-bold">Create account</h1>
      <p className="mt-1 mb-6 text-sm text-muted">For patients. Doctors get their account from the clinic.</p>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" autoComplete="name" required {...field('name')} />
        <Input label="Email" type="email" autoComplete="email" required {...field('email')} />
        <Input label="Mobile number" type="tel" autoComplete="tel" placeholder="0300 1234567" required
          hint="We text you when your turn is near." {...field('phone')} />
        <Input label="Password" type="password" autoComplete="new-password" minLength={8} required
          hint="At least 8 characters." {...field('password')} />
        <ErrorMessage>{error}</ErrorMessage>
        <Button type="submit" busy={busy} className="w-full">Create account</Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Have an account? <Link to="/login" state={state} className="font-semibold text-brand underline">Log in</Link>
      </p>
    </Card>
  );
}
