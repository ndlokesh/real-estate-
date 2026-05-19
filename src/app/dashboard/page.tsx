import { supabase } from '@/lib/supabase';
import { Building2, Users, Flame, Star, Snowflake, TrendingUp, Brain, Phone } from 'lucide-react';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { generateAnalytics } from '@/app/actions/chat';

export const revalidate = 0;

async function getLeads() {
  try {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data?.map((lead: any) => ({
      _id: lead.id,
      name: lead.name,
      phone: lead.phone,
      requirement: lead.requirement,
      budget: lead.budget,
      location: lead.location || '—',
      urgencyScore: lead.urgency_score,
      overallScore: lead.overall_score,
      closeProbability: lead.estimated_close_probability,
      followUpHours: lead.follow_up_urgency_hours,
      recommendedAction: lead.recommended_action,
      reasoning: lead.reasoning,
      createdAt: lead.created_at,
    })) || [];
  } catch {
    return [{
      _id: 'mock1', name: 'Rahul Sharma (Mock)', phone: '+91 98765 43210',
      requirement: '3BHK Luxury', budget: '₹1.5 Crore', location: 'Banjara Hills',
      urgencyScore: 'Hot', overallScore: 8.5, closeProbability: '72%',
      followUpHours: 4, recommendedAction: 'Call immediately',
      reasoning: 'High budget with specific requirement.', createdAt: new Date().toISOString(),
    }];
  }
}

export default async function DashboardPage() {
  const leads = await getLeads();
  const hotLeads = leads.filter((l: any) => l.urgencyScore === 'Hot');
  const warmLeads = leads.filter((l: any) => l.urgencyScore === 'Warm');
  const coldLeads = leads.filter((l: any) => l.urgencyScore === 'Cold');

  // AI Analytics (only if there are leads)
  let analytics: any = null;
  if (leads.length > 0 && process.env.GEMINI_API_KEY) {
    analytics = await generateAnalytics(JSON.stringify(leads.slice(0, 20)));
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0b1f3c] text-white hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-2 border-b border-white/10">
          <Building2 className="text-yellow-400 w-6 h-6" />
          <span className="font-bold text-xl">PrimeHoldings</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/10 text-yellow-400">
            <Users className="w-5 h-5" />
            <span className="font-medium">All Leads</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-white/10">
          <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/5 transition-colors text-gray-300 hover:text-white">
            <span className="font-medium flex-1">Back to Site</span>
            {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
              ? <UserButton />
              : <div className="w-8 h-8 rounded-full bg-gray-500" />}
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">

          {/* Header */}
          <header className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Lead Intelligence Dashboard</h1>
              <p className="text-gray-500 mt-1">AI-scored leads from your Property Assistant.</p>
            </div>
            <div className="md:hidden">
              {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <UserButton /> : <div className="w-8 h-8 rounded-full bg-gray-300" />}
            </div>
          </header>

          {/* Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Leads', value: leads.length, icon: <Users className="w-5 h-5" />, color: 'bg-blue-50 text-[#0b1f3c]' },
              { label: 'Hot Leads', value: hotLeads.length, icon: <Flame className="w-5 h-5" />, color: 'bg-red-50 text-red-500' },
              { label: 'Warm Leads', value: warmLeads.length, icon: <Star className="w-5 h-5" />, color: 'bg-yellow-50 text-yellow-600' },
              { label: 'Cold Leads', value: coldLeads.length, icon: <Snowflake className="w-5 h-5" />, color: 'bg-slate-50 text-slate-500' },
            ].map((card, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className={`p-3 rounded-full ${card.color}`}>{card.icon}</div>
                <div>
                  <p className="text-gray-500 text-sm font-medium">{card.label}</p>
                  <p className="text-2xl font-bold">{card.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* AI Analytics Panel */}
          {analytics && (
            <div className="bg-[#0b1f3c] rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-yellow-400" />
                <h2 className="font-semibold text-lg">AI Insights</h2>
                <span className="ml-auto text-xs text-yellow-300 bg-yellow-400/10 px-2 py-1 rounded-full">Powered by Gemini</span>
              </div>
              <p className="text-yellow-300 font-medium mb-4">{analytics.summary_headline}</p>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-xs mb-1">Top Budget Bracket</p>
                  <p className="font-semibold">{analytics.top_budget_bracket}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-xs mb-1">Top Location</p>
                  <p className="font-semibold">{analytics.top_location}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-gray-400 text-xs mb-1">Predicted Hot Leads (next week)</p>
                  <p className="font-semibold text-yellow-400">{analytics.predicted_hot_leads_next_week}</p>
                </div>
              </div>
              {analytics.agent_action_items?.length > 0 && (
                <div className="mt-4">
                  <p className="text-gray-400 text-xs mb-2">This Week's Action Items</p>
                  <ul className="space-y-1">
                    {analytics.agent_action_items.map((item: string, i: number) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-yellow-400 mt-0.5">→</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Leads Table */}
          <div className="bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-[#0b1f3c] text-white text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-5 py-4">Lead</th>
                    <th className="px-5 py-4">Requirement</th>
                    <th className="px-5 py-4">Budget</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">AI Score</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">Follow Up</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {leads.map((lead: any) => (
                    <tr key={lead._id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="font-medium text-gray-900">{lead.name}</div>
                        <div className="text-gray-400 text-xs flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" />{lead.phone}
                        </div>
                      </td>
                      <td className="px-5 py-4">{lead.requirement}</td>
                      <td className="px-5 py-4 font-medium text-gray-800">{lead.budget}</td>
                      <td className="px-5 py-4">{lead.location}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="relative w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${lead.overallScore >= 7.5 ? 'bg-red-500' : lead.overallScore >= 5 ? 'bg-yellow-500' : 'bg-slate-400'}`}
                              style={{ width: `${(lead.overallScore / 10) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold">{lead.overallScore ?? '—'}/10</span>
                        </div>
                        {lead.closeProbability && (
                          <div className="text-xs text-gray-400 mt-0.5">{lead.closeProbability} close</div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold
                          ${lead.urgencyScore === 'Hot' ? 'bg-red-50 text-red-600 border border-red-200' : ''}
                          ${lead.urgencyScore === 'Warm' ? 'bg-yellow-50 text-yellow-600 border border-yellow-200' : ''}
                          ${lead.urgencyScore === 'Cold' ? 'bg-slate-50 text-slate-600 border border-slate-200' : ''}
                        `}>
                          {lead.urgencyScore === 'Hot' && <Flame className="w-3.5 h-3.5" />}
                          {lead.urgencyScore === 'Warm' && <Star className="w-3.5 h-3.5" />}
                          {lead.urgencyScore === 'Cold' && <Snowflake className="w-3.5 h-3.5" />}
                          {lead.urgencyScore}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        {lead.followUpHours ? (
                          <span className={`font-semibold ${lead.followUpHours <= 4 ? 'text-red-600' : lead.followUpHours <= 24 ? 'text-yellow-600' : 'text-gray-500'}`}>
                            Within {lead.followUpHours}h
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-5 py-4 text-gray-400 whitespace-nowrap text-xs">
                        {new Date(lead.createdAt).toLocaleDateString()} {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                  {leads.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                        No leads yet. Your AI chatbot is waiting for its first visitor!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
