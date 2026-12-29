import { joinClasses } from '../../utils/text.js';

export function Card({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={joinClasses('rounded-xl border border-line bg-surface p-5', className)} {...props}>
      {children}
    </Tag>
  );
}
