import { useMemo } from "react";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import type { EmployeeRow } from "../types";

ModuleRegistry.registerModules([AllCommunityModule]);

interface Props {
  employees: EmployeeRow[];
  onEmployeeClick: (id: string) => void;
}

export default function EmployeeTable({ employees, onEmployeeClick }: Props) {
  const columnDefs = useMemo<ColDef[]>(
    () => [
      { field: "firstName", headerName: "First Name", flex: 1 },
      { field: "lastName", headerName: "Last Name", flex: 1 },
      {
        headerName: "Details",
        width: 90,
        sortable: false,
        filter: false,
        cellRenderer: (params: ICellRendererParams<EmployeeRow>) => (
          <button
            onClick={() => onEmployeeClick(params.data!.id)}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20 }}
            title="View details"
          >
            👤
          </button>
        ),
      },
    ],
    [onEmployeeClick]
  );

  return (
    <div style={{ height: 500, width: "100%" }}>
      <AgGridReact
        theme={themeQuartz}
        rowData={employees}
        columnDefs={columnDefs}
        defaultColDef={{ sortable: true, filter: true }}
      />
    </div>
  );
}
