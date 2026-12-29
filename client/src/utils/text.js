export const plural = (count, singular, many = `${singular}s`) => `${count} ${count === 1 ? singular : many}`;

export const joinClasses = (...classes) => classes.filter(Boolean).join(' ');
