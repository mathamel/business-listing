type Props = {
  title: string;
  summary?: string;
  href?: string;
};

export default function ListingCard({ title, summary, href }: Props) {
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    href ? (
      <a href={href} className="block rounded-lg border border-black/10 p-4 hover:shadow-sm transition-shadow">
        {children}
      </a>
    ) : (
      <div className="rounded-lg border border-black/10 p-4 hover:shadow-sm transition-shadow">{children}</div>
    );

  return (
    <Wrapper>
      <h3 className="font-medium">{title}</h3>
      {summary && <p className="text-sm text-gray-600 mt-1">{summary}</p>}
    </Wrapper>
  );
}


