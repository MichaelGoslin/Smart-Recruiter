// src/App.jsx (updated for Recruiter view)
import { useState } from "react";
import { useEmployeeData } from "./hooks/useEmployeeData";

function App() {
  const { employees, loading, error } = useEmployeeData();
  const [sourceFilter, setSourceFilter] = useState("All");

  if (loading) return <p>Loading candidate data...</p>;
  if (error) return <p>Error loading data: {error}</p>;

  const sources = ["All", ...new Set(employees.map(e => e.RecruitmentSource))];
  const filtered = sourceFilter === "All"
    ? employees
    : employees.filter(e => e.RecruitmentSource === sourceFilter);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Recruiter Dashboard</h1>
      <select
        value={sourceFilter}
        onChange={(e) => setSourceFilter(e.target.value)}
        className="mb-4 p-2 border rounded"
      >
        {sources.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <table className="w-full border">
        <thead>
          <tr>
            <th>Name</th><th>Position</th><th>Source</th>
            <th>Date Hired</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(emp => (
            <tr key={emp.EmpID}>
              <td>{emp.Employee_Name}</td>
              <td>{emp.Position}</td>
              <td>{emp.RecruitmentSource}</td>
              <td>{emp.DateofHire}</td>
              <td>{emp.EmploymentStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;