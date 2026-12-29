import { Button } from '../../components/ui/Button.jsx';
import { EmptyState } from '../../components/ui/Feedback.jsx';

export default function NotFoundPage() {
  return (
    <EmptyState title="This page does not exist">
      <Button to="/">Go to the home page</Button>
    </EmptyState>
  );
}
