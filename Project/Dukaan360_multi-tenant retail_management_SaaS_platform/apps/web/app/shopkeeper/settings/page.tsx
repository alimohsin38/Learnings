export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2">
        {['Business profile', 'Notifications', 'Security', 'Tax settings'].map((setting) => (
          <div key={setting} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-xl font-bold text-white">{setting}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
