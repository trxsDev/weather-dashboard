import WeatherDashboard from "@/components/WeatherDashboard";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;

  return (
    <main>
      <WeatherDashboard locale={locale} />
    </main>
  );
}
