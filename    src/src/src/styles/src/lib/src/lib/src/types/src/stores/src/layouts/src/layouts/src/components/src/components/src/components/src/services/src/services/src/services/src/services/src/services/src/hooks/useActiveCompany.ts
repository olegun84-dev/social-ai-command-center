import { useEffect, useState } from 'react';
import { useAuth } from '@/stores/auth';
import { listMyCompanies } from '@/services/company.service';
import type { Company } from '@/types/database';

export function useActiveCompany() {
  const { activeCompanyId, setActiveCompany } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await listMyCompanies();
      const list = res.data ?? [];
      setCompanies(list);
      const stored = localStorage.getItem('active_company_id');
      const valid = list.find((c) => c.id === stored) ?? list[0];
      if (valid && valid.id !== activeCompanyId) setActiveCompany(valid.id);
      setLoading(false);
    })();
  }, []);

  const company = companies.find((c) => c.id === activeCompanyId) ?? companies[0] ?? null;
  return { company, companies, loading, setActiveCompany };
}