import { Link, useLocation } from 'react-router';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ErrorMessage } from '../../components/ui/Feedback.jsx';
import { Input } from '../../components/ui/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useForm } from '../../hooks/useForm.js';

export default function LoginPage() {
  const { login } = useAuth();
  const { state } = useLocation();
  const { values, field } = useForm({ email: '', password: '' });
  const { run, busy, error } = useAction(() => login(values));

  // After a successful login, GuestOnly sends the user on.
  const submit = (event) => {
    event.preventDefault();
    run();
  };

  return (
    <Card className="mx-auto max-w-md sm:p-8">
      <h1 className="mb-6 text-2xl font-bold">Log in</h1>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" autoComplete="email" required {...field('email')} />
        <Input label="Password" type="password" autoComplete="current-password" required {...field('password')} />
        <ErrorMessage>{error}</ErrorMessage>
        <Button type="submit" busy={busy} className="w-full">Log in</Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New to CureLink? <Link to="/register" state={state} className="font-semibold text-brand underline">Create account</Link>
      </p>
    </Card>
  );
}
