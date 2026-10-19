import { Filter } from "lucide-react";

interface AdminStatusFilterProps {
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  totalCount: number;
}

export function AdminStatusFilter({
  selectedStatus,
  onSelectStatus,
  totalCount,
}: AdminStatusFilterProps) {
  const tabs = [
    { id: "ALL", label: "Todos" },
    { id: "Recibido", label: "Recibidos" },
    { id: "EnProceso", label: "En Proceso" },
    { id: "Resuelto", label: "Resueltos" },
    { id: "Rechazado", label: "Rechazados" },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-2 max-w-full overflow-hidden">
        <Filter className="w-4 h-4 text-slate-500 shrink-0" />
        <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider shrink-0">
          Filtrar:
        </span>
        <div className="inline-flex max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-white p-1 shadow-2xs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelectStatus(tab.id)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedStatus === tab.id
                  ? "bg-emerald-700 text-white shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-slate-500 font-medium">
        Total de reclamos: <strong className="text-slate-800">{totalCount}</strong>
      </div>
    </div>
  );
}
