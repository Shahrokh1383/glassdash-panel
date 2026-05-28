/**
 * Opens a new window with a formatted table of recent transactions
 * and triggers the browser's print dialog (which can be saved as PDF).
 * @param {Array} transactions
 */
export function printTransactionsPDF(transactions) {
  const printWindow = window.open("", "_blank", "width=800,height=600");
  if (!printWindow) {
    alert("Please allow popups for this website to print.");
    return;
  }

  const tableRows = transactions
    .map(
      (tx) => `
      <tr>
        <td>${tx.user || "N/A"}</td>
        <td>${tx.product || "N/A"}</td>
        <td>${new Date(tx.created_at).toLocaleDateString()}</td>
        <td>${tx.status}</td>
        <td>$${Number(tx.amount).toFixed(2)}</td>
      </tr>`
    )
    .join("");

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Recent Transactions</title>
        <style>
          body { font-family: sans-serif; margin: 2rem; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
          th { background: #f5f5f5; }
        </style>
      </head>
      <body>
        <h2>Recent Transactions</h2>
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Product</th>
              <th>Date</th>
              <th>Status</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
}