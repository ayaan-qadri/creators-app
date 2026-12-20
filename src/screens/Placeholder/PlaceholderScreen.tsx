import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { PLACEHOLDER_META, type PlaceholderKey } from './placeholder.utils';

export function PlaceholderScreen({ section }: { section: PlaceholderKey }) {
  const { title, desc, Icon } = PLACEHOLDER_META[section];
  return (
    <div className="m-auto flex flex-col items-center text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{desc}</p>
      <Button asChild className="mt-3">
        <Link to="/bookings">Back to Bookings</Link>
      </Button>
    </div>
  );
}
