import { useEffect, useState } from 'react';
import { Users as UsersIcon, Shield, User } from 'lucide-react';
import { supabase, Profile } from '../../lib/supabase';

/** Legacy users list from Supabase — no user list API yet. */
export function UsersTab() {
  const [users, setUsers] = useState<Profile[]>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setUsers(data);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-slate-800">المستخدمين</h1>
        <div className="flex items-center gap-2 text-slate-600">
          <UsersIcon className="w-5 h-5" />
          <span className="font-medium">إجمالي: {users.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <div key={user.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-600 to-primary-400 flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <RoleBadge role={user.role} />
            </div>

            <h3 className="text-lg font-bold text-slate-800 mb-1">
              {user.full_name || 'مستخدم'}
            </h3>
            <p className="text-slate-600 text-sm mb-4">{user.email}</p>

            <div className="text-xs text-slate-500">
              انضم في {new Date(user.created_at).toLocaleDateString('ar-SA')}
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <UsersIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>لا يوجد مستخدمين حتى الآن</p>
        </div>
      )}
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  if (role === 'admin') {
    return (
      <span className="flex items-center gap-1 bg-gradient-to-l from-amber-100 to-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-medium">
        <Shield className="w-3 h-3" />
        مدير
      </span>
    );
  }

  return (
    <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-medium">
      مستخدم
    </span>
  );
}
