export const formatDate = (iso: string | null) =>
	iso
		? new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }).format(
				new Date(`${iso}T12:00:00`),
			)
		: 'Sin publicar';

export const readingTime = (content: string[]) => {
	const words = content.join(' ').split(/\s+/).filter(Boolean).length;
	return `${Math.max(1, Math.round(words / 180))} min de lectura`;
};

export const formatCount = (count: number, singular: string, plural: string) =>
	`${count} ${count === 1 ? singular : plural}`;
