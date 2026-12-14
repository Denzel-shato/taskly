import type { ReactNode } from "react";

export interface DataTableColumn<Row> {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: "left" | "right";
}

export interface DataTableProps<Row extends { id: string }> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  emptyMessage?: string;
  caption: string;
}

export function DataTable<Row extends { id: string }>({
  columns,
  rows,
  emptyMessage = "Nothing to show yet.",
  caption,
}: DataTableProps<Row>) {
  return (
    <div className="taskly-table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="taskly-table">
        <caption className="taskly-sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={column.align === "right" ? "taskly-table__numeric" : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="taskly-table__empty" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={column.align === "right" ? "taskly-table__numeric" : undefined}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
