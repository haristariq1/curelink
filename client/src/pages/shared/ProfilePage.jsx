import { updateProfile } from '../../api/auth.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ErrorMessage } from '../../components/ui/Feedback.jsx';
import { Input, Textarea } from '../../components/ui/Field.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useForm } from '../../hooks/useForm.js';
import { ROLES } from '../../utils/constants.js';
import { today } from '../../utils/dates.js';

function DetailsForm() {
  const { user, setUser } = useAuth();
  const showToast = useToast();
  const { name, phone, dateOfBirth, allergies } = user;
  const { values, field } = useForm({ name, phone, dateOfBirth, allergies });
  const { run, busy, error } = useAction(async () => {
    setUser(await updateProfile(values));
    showToast('Profile saved');
  });

  const submit = (event) => {
    event.preventDefault();
    run();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-lg font-semibold">Your details</h2>
      <Input label="Full name" autoComplete="name" required {...field('name')} />
      <Input label="Mobile number" type="tel" autoComplete="tel" required {...field('phone')} />
      {user.role === ROLES.PATIENT && (
        <>
          <Input label="Date of birth" type="date" autoComplete="bday" max={today()} {...field('dateOfBirth')} />
          <Textarea label="Allergies" rows={2} maxLength={500} hint="Your doctor sees this before prescribing."
            {...field('allergies')} />
        </>
      )}
      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" busy={busy}>Save profile</Button>
    </form>
  );
}

function PasswordForm() {
  const { changePassword } = useAuth();
  const showToast = useToast();
  const { values, field, setValue } = useForm({ currentPassword: '', newPassword: '' });
  const { run, busy, error } = useAction(async () => {
    await changePassword(values);
    setValue('currentPassword', '');
    setValue('newPassword', '');
    showToast('Password changed');
  });

  const submit = (event) => {
    event.preventDefault();
    run();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-lg font-semibold">Change password</h2>
      <Input label="Current password" type="password" autoComplete="current-password" required {...field('currentPassword')} />
      <Input label="New password" type="password" autoComplete="new-password" minLength={8} required
        hint="At least 8 characters. Other devices will be logged out." {...field('newPassword')} />
      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" variant="secondary" busy={busy}>Change password</Button>
    </form>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Profile" description={user.email} />
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Card><DetailsForm /></Card>
        <Card><PasswordForm /></Card>
      </div>
    </>
  );
}
