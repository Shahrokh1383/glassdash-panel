import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import TableCard from "../shared/cards/TableCard";
import StatusBadge from "../shared/ui/StatusBadge";
import Avatar from "../shared/ui/Avatar";
import { useDashboard } from "../../context/dashboard/DashboardContext";
import { printTransactionsPDF } from "../../utils/print";

const avatarColors = ["emerald", "gold", "coral", "slate"];

const RecentTransactions = () => {
  const { data } = useDashboard();
  const navigate = useNavigate();
  const transactions = data?.recent_transactions;

  const handleExport = useCallback(() => {
    if (transactions) {
      printTransactionsPDF(transactions);
    }
  }, [transactions]);

  const handleViewAll = useCallback(() => {
    navigate("/transactions");
  }, [navigate]);

  if (!transactions) return null;
  if (transactions.length === 0) {
    return (
      <div className="col-12">
        <TableCard title="Recent Transactions" subtitle="No transactions yet">
          <p className="text-muted p-3">No recent transactions</p>
        </TableCard>
      </div>
    );
  }

  return (
    <div className="col-12">
      <TableCard
        title="Recent Transactions"
        subtitle="Latest orders and payments"
        actions={
          <>
            <button className="btn-glass" onClick={handleViewAll}>
              View All
            </button>
            <button className="btn-glass" onClick={handleExport}>
              Export
            </button>
          </>
        }
      >
        <table className="table-custom">
          <thead>
            <tr>
              <th>CUSTOMER</th>
              <th>PRODUCT</th>
              <th>DATE</th>
              <th>STATUS</th>
              <th>AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn, index) => (
              <tr key={txn.id}>
                <td>
                  <div className="customer-cell">
                    <Avatar
                      name={txn.user}
                      src={txn.user_avatar}
                      colorClass={avatarColors[index % avatarColors.length]}
                    />
                    <div>
                      <div className="customer-name">{txn.user}</div>
                      <div className="customer-email">
                        {txn.user_email ?? ""}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{txn.product ?? "N/A"}</td>
                <td>{new Date(txn.created_at).toLocaleDateString()}</td>
                <td>
                  <StatusBadge status={txn.status} />
                </td>
                <td className="amount">
                  ${Number(txn.amount).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
    </div>
  );
};

export default RecentTransactions;