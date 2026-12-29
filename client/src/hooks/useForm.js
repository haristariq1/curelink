import { useState } from 'react';

// const { values, field, setValue } = useForm({ email: '' });
// <Input label="Email" {...field('email')} />
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const setValue = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const field = (name) => ({
    name,
    value: values[name],
    onChange: (event) => setValue(name, event.target.value),
  });
  return { values, field, setValue };
}
