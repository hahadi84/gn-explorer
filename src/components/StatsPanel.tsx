import { ChartColumnBig, GraduationCap, ShieldEllipsis } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { categoryChart, lastSevenDaysChart, topSchoolChart } from '../lib/stats';
import type { LocalStats } from '../types';

interface StatsPanelProps {
  stats: LocalStats;
}

function StatsPanel({ stats }: StatsPanelProps) {
  const visitData = lastSevenDaysChart(stats);
  const schoolData = topSchoolChart(stats);
  const categoryData = categoryChart(stats);

  return (
    <>
      <section className="summary-grid">
        <div className="panel summary-card">
          <ChartColumnBig size={18} />
          <strong>{stats.totalVisits.toLocaleString()}회</strong>
          <span>전체 방문</span>
        </div>
        <div className="panel summary-card">
          <GraduationCap size={18} />
          <strong>{Object.keys(stats.schoolSelections).length}개교</strong>
          <span>탐색한 학교 수</span>
        </div>
        <div className="panel summary-card">
          <ShieldEllipsis size={18} />
          <strong>{stats.adminOpens}회</strong>
          <span>관리실 진입</span>
        </div>
      </section>

      <section className="stats-grid">
        <article className="panel chart-card">
          <div className="section-title">
            <div>
              <p className="eyebrow">Visits</p>
              <h2>최근 7일 방문 추이</h2>
            </div>
            <p className="section-helper">현재 브라우저 기준 로컬 기록입니다.</p>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d7d0bf" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="visits"
                  stroke="#1d5a43"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel chart-card">
          <div className="section-title">
            <div>
              <p className="eyebrow">Schools</p>
              <h2>자주 선택된 학교</h2>
            </div>
            <p className="section-helper">이 기기에서 여러 번 연 탐색 흐름을 집계했어요.</p>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={schoolData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d7d0bf" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#2d728f" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel chart-card full">
          <div className="section-title">
            <div>
              <p className="eyebrow">Categories</p>
              <h2>장소 카테고리 열람 수</h2>
            </div>
            <p className="section-helper">
              장소를 눌렀을 때 카테고리별로 얼마나 자주 살폈는지 보여줘요.
            </p>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d7d0bf" />
                <XAxis dataKey="category" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#c89a3d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>
    </>
  );
}

export default StatsPanel;
