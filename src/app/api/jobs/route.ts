export const runtime = "nodejs";

type ArbeitnowJob = {
  slug?: string;
  title?: string;
  company_name?: string;
  location?: string;
  remote?: boolean;
  url?: string;
  tags?: string[];
  job_types?: string[];
  created_at?: string;
  description?: string;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().toLowerCase().slice(0, 120);
  const page = Math.max(1, Math.min(20, Number(searchParams.get("page") || 1)));
  try {
    const upstream = await fetch("https://www.arbeitnow.com/api/job-board-api?page=" + page, {
      headers: { Accept: "application/json" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(12000)
    });
    if (!upstream.ok) return Response.json({ error: "The job feed is temporarily unavailable." }, { status: 502 });
    const payload = await upstream.json() as { data?: ArbeitnowJob[]; links?: { next?: string | null } };
    const jobs = (payload.data || []).filter(job => {
      if (!query) return true;
      const haystack = [job.title, job.company_name, job.location, ...(job.tags || []), ...(job.job_types || [])].join(" ").toLowerCase();
      return haystack.includes(query);
    }).map(job => ({
      id: job.slug || job.url || [job.company_name, job.title].join("-"),
      title: job.title || "Untitled role",
      company: job.company_name || "Company not listed",
      location: job.location || (job.remote ? "Remote" : "Location not listed"),
      remote: Boolean(job.remote),
      url: job.url || "",
      tags: job.tags || [],
      jobTypes: job.job_types || [],
      postedAt: job.created_at || ""
    }));
    return Response.json({ jobs, page, hasMore: Boolean(payload.links?.next), source: "Arbeitnow" });
  } catch {
    return Response.json({ error: "Unable to load live jobs right now. Please try again shortly." }, { status: 502 });
  }
}
