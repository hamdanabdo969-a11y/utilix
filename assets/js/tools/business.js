/* Business tools — invoice (printable) + VAT calculator. */
"use strict";
(function () {
  registerTool("invoice-generator", function (box) {
    var from = window.TK.input("text", "Your business name", "Utilix Studio");
    var to = window.TK.input("text", "Client name", "Acme Ltd");
    var num = window.TK.input("text", "Invoice no.", "INV-001");
    var desc = window.TK.input("text", "Item description", "Design work");
    var qty = window.TK.input("number", "Qty", "2"); var price = window.TK.input("number", "Unit price", "50");
    var vat = window.TK.input("number", "VAT %", "0");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("From", from)); g.appendChild(window.TK.field("Bill to", to)); box.appendChild(g);
    var g2 = window.TK.el("div", "row3");
    g2.appendChild(window.TK.field("Invoice no.", num)); g2.appendChild(window.TK.field("Item", desc)); g2.appendChild(window.TK.field("VAT %", vat)); box.appendChild(g2);
    var g3 = window.TK.el("div", "row2");
    g3.appendChild(window.TK.field("Quantity", qty)); g3.appendChild(window.TK.field("Unit price", price)); box.appendChild(g3);
    var prev = window.TK.el("div", "invoice"); prev.hidden = true; box.appendChild(prev);
    box.appendChild(window.TK.button("Preview invoice", "btn-primary", function () {
      var sub = (+qty.value || 0) * (+price.value || 0), tax = sub * (+vat.value || 0) / 100, total = sub + tax;
      prev.hidden = false;
      prev.innerHTML = "<h2 style='margin:0'>INVOICE " + window.TK.escapeHtml(num.value) + "</h2><p><b>From:</b> " + window.TK.escapeHtml(from.value) + "<br><b>Bill to:</b> " + window.TK.escapeHtml(to.value) + "<br><b>Date:</b> " + new Date().toLocaleDateString() + "</p>" +
        "<table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr><tr><td>" + window.TK.escapeHtml(desc.value) + "</td><td>" + qty.value + "</td><td>" + price.value + "</td><td>" + sub.toFixed(2) + "</td></tr></table>" +
        "<p style='text-align:end'>Subtotal: " + sub.toFixed(2) + "<br>VAT (" + vat.value + "%): " + tax.toFixed(2) + "<br><b>Total: " + total.toFixed(2) + "</b></p>";
    }));
    box.appendChild(window.TK.button("Print / Save as PDF", "", function () { window.print(); }));
    box.appendChild(window.TK.note("Honest limit: this is a single-item invoice in this batch. Printing uses your browser's Print → Save as PDF."));
  });
  registerTool("vat-calculator", function (box) {
    var amount = window.TK.input("number", "Amount", "100"); var rate = window.TK.input("number", "VAT %", "15");
    var mode = document.createElement("select"); mode.className = "input";
    [["add", "Add VAT (net → gross)"], ["remove", "Remove VAT (gross → net)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    var g = window.TK.el("div", "row3"); g.appendChild(window.TK.field("Amount", amount)); g.appendChild(window.TK.field("VAT %", rate)); g.appendChild(window.TK.field("Mode", mode)); box.appendChild(g);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); res.hidden = false; box.appendChild(res);
    function calc() {
      var a = parseFloat(amount.value) || 0, r = parseFloat(rate.value) || 0;
      if (mode.value === "add") { var tax = a * r / 100; out.textContent = "VAT: " + tax.toFixed(2) + "\nTotal incl. VAT: " + (a + tax).toFixed(2); }
      else { var net = a / (1 + r / 100); out.textContent = "Net amount: " + net.toFixed(2) + "\nVAT included: " + (a - net).toFixed(2); }
    }
    [amount, rate, mode].forEach(function (e) { e.addEventListener("input", calc); e.addEventListener("change", calc); }); calc();
  });
})();

/* Batch 2 — Business: loan calculator + receipt generator. */
"use strict";
(function () {
  registerTool("loan-calculator", function (box) {
    var principal = window.TK.input("number", "Loan amount", "10000"); principal.min = 0;
    var rate = window.TK.input("number", "Annual interest rate %", "8"); rate.min = 0; rate.step = 0.1;
    var months = window.TK.input("number", "Term (months)", "24"); months.min = 1;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Loan amount", principal)); g.appendChild(window.TK.field("Annual rate %", rate)); g.appendChild(window.TK.field("Term (months)", months)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    function calc() {
      var P = parseFloat(principal.value) || 0, r = (parseFloat(rate.value) || 0) / 100 / 12, n = parseInt(months.value, 10) || 1;
      var pay = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
      var total = pay * n, interest = total - P;
      var html = "<table><tr><th>Monthly payment</th><td><b>" + pay.toFixed(2) + "</b></td></tr>" +
        "<tr><th>Total paid</th><td>" + total.toFixed(2) + "</td></tr>" +
        "<tr><th>Total interest</th><td>" + interest.toFixed(2) + "</td></tr></table>";
      var bal = P, rows = "<table><tr><th>#</th><th>Payment</th><th>Interest</th><th>Principal</th><th>Balance</th></tr>";
      var show = Math.min(n, 12);
      for (var i = 1; i <= show; i++) {
        var intr = bal * r, prin = pay - intr; bal = Math.max(0, bal - prin);
        rows += "<tr><td>" + i + "</td><td>" + pay.toFixed(2) + "</td><td>" + intr.toFixed(2) + "</td><td>" + prin.toFixed(2) + "</td><td>" + bal.toFixed(2) + "</td></tr>";
      }
      rows += "</table>";
      if (n > 12) rows += "<p class='note'>First 12 of " + n + " payments shown.</p>";
      out.innerHTML = html + rows;
    }
    [principal, rate, months].forEach(function (e) { e.addEventListener("input", calc); });
    calc();
  });
  registerTool("receipt-generator", function (box) {
    var business = window.TK.input("text", "Your business name", "Utilix Store");
    var num = window.TK.input("text", "Receipt no.", "REC-001");
    var method = document.createElement("select"); method.className = "input";
    ["Cash", "Card", "Bank transfer", "Mobile payment"].forEach(function (m) { var o = document.createElement("option"); o.value = m; o.textContent = m; method.appendChild(o); });
    var items = window.TK.textarea(5, "Coffee,2,3.50\nSandwich,1,6.00\nCake,1,4.25");
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Business", business)); g.appendChild(window.TK.field("Receipt no.", num)); g.appendChild(window.TK.field("Payment method", method)); box.appendChild(g);
    box.appendChild(window.TK.field("Items — one per line: name, qty, unit price", items));
    var prev = window.TK.el("div", "invoice"); prev.hidden = true; box.appendChild(prev);
    box.appendChild(window.TK.note("Receipts are printed with your browser's Print → Save as PDF, like the invoice tool."));
    box.appendChild(window.TK.button("Preview receipt", "btn-primary", function () {
      var lines = items.value.split("\n").filter(function (l) { return l.trim() !== ""; });
      var total = 0, rows = "";
      lines.forEach(function (l) {
        var p = l.split(","); var name = (p[0] || "").trim(), qty = parseFloat(p[1]) || 0, price = parseFloat(p[2]) || 0;
        var lineTotal = qty * price; total += lineTotal;
        rows += "<tr><td>" + window.TK.escapeHtml(name) + "</td><td>" + qty + "</td><td>" + price.toFixed(2) + "</td><td>" + lineTotal.toFixed(2) + "</td></tr>";
      });
      if (!rows) { prev.hidden = false; prev.innerHTML = "<p>Add at least one item line.</p>"; return; }
      prev.hidden = false;
      prev.innerHTML = "<h2 style='margin:0;text-align:center'>RECEIPT</h2><p style='text-align:center'>" + window.TK.escapeHtml(business.value) + "<br>Receipt " + window.TK.escapeHtml(num.value) + " · " + new Date().toLocaleString() + "<br>Paid by: " + window.TK.escapeHtml(method.value) + "</p>" +
        "<table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>" + rows + "</table>" +
        "<p style='text-align:end'><b>Total paid: " + total.toFixed(2) + "</b></p><p style='text-align:center'>Thank you!</p>";
    }));
    box.appendChild(window.TK.button("Print / Save as PDF", "", function () { window.print(); }));
  });
})();

/* Batch 3 — Business: discount & tip calculator + manual-rate currency converter. */
"use strict";
(function () {
  registerTool("discount-tip", function (box) {
    var price = window.TK.input("number", "Original price", "100"); price.min = 0;
    var discount = window.TK.input("number", "Discount %", "20"); discount.min = 0; discount.max = 100;
    var tax = window.TK.input("number", "Tax % (applied after discount)", "0"); tax.min = 0;
    var tip = window.TK.input("number", "Tip % (applied after discount + tax)", "10"); tip.min = 0;
    var people = window.TK.input("number", "Split between (people)", "1"); people.min = 1;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Original price", price)); g.appendChild(window.TK.field("Discount %", discount)); g.appendChild(window.TK.field("Tax %", tax)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Tip %", tip)); g.appendChild(window.TK.field("Split between", people)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    function calc() {
      var p = parseFloat(price.value) || 0, d = Math.min(100, Math.max(0, parseFloat(discount.value) || 0));
      var tx = parseFloat(tax.value) || 0, tp = parseFloat(tip.value) || 0, n = Math.max(1, parseInt(people.value, 10) || 1);
      var disc = p * d / 100, afterDisc = p - disc, taxAmt = afterDisc * tx / 100, tipAmt = (afterDisc + taxAmt) * tp / 100;
      var total = afterDisc + taxAmt + tipAmt;
      out.innerHTML = "<table>" +
        "<tr><th>Original price</th><td>" + p.toFixed(2) + "</td></tr>" +
        "<tr><th>Discount (" + d + "%)</th><td>− " + disc.toFixed(2) + "</td></tr>" +
        "<tr><th>After discount</th><td>" + afterDisc.toFixed(2) + "</td></tr>" +
        "<tr><th>Tax (" + tx + "%)</th><td>+ " + taxAmt.toFixed(2) + "</td></tr>" +
        "<tr><th>Tip (" + tp + "%)</th><td>+ " + tipAmt.toFixed(2) + "</td></tr>" +
        "<tr><th>Total to pay</th><td><b>" + total.toFixed(2) + "</b></td></tr>" +
        "<tr><th>Per person (" + n + ")" + "</th><td><b>" + (total / n).toFixed(2) + "</b></td></tr>" +
        "<tr><th>Discount saved</th><td>" + disc.toFixed(2) + "</td></tr></table>";
    }
    [price, discount, tax, tip, people].forEach(function (e) { e.addEventListener("input", calc); });
    calc();
  });
  registerTool("currency-converter", function (box) {
    var amount = window.TK.input("number", "Amount", "100"); amount.min = 0;
    var from = window.TK.input("text", "From currency (code, e.g. USD)", "USD");
    var to = window.TK.input("text", "To currency (code, e.g. SYP)", "SYP");
    var rate = window.TK.input("number", "Rate: 1 FROM = ? TO", "10000"); rate.min = 0; rate.step = 0.01;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Amount", amount)); g.appendChild(window.TK.field("Rate (1 FROM = ? TO)", rate)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("From", from)); g.appendChild(window.TK.field("To", to)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("MANUAL RATE — this tool never fetches exchange rates. Enter the rate yourself from your bank, a money changer, or today's news, and double-check it: a wrong rate here is your rate, not a live one."));
    function calc() {
      var a = parseFloat(amount.value) || 0, r = parseFloat(rate.value) || 0;
      var f = (from.value || "?").trim().toUpperCase(), t = (to.value || "?").trim().toUpperCase();
      var conv = a * r, back = r ? a / r : 0;
      out.innerHTML = "<table>" +
        "<tr><th>Conversion</th><td><b>" + a.toLocaleString() + " " + window.TK.escapeHtml(f) + " = " + conv.toLocaleString(undefined, { maximumFractionDigits: 2 }) + " " + window.TK.escapeHtml(t) + "</b></td></tr>" +
        "<tr><th>Rate used</th><td>1 " + window.TK.escapeHtml(f) + " = " + r.toLocaleString() + " " + window.TK.escapeHtml(t) + " (manual)</td></tr>" +
        "<tr><th>Reverse</th><td>1 " + window.TK.escapeHtml(t) + " = " + (r ? (1 / r).toFixed(6) : "—") + " " + window.TK.escapeHtml(f) + "</td></tr>" +
        "<tr><th>" + window.TK.escapeHtml(t) + " back to " + window.TK.escapeHtml(f) + "</th><td>" + conv.toLocaleString(undefined, { maximumFractionDigits: 2 }) + " " + window.TK.escapeHtml(t) + " = " + back.toLocaleString(undefined, { maximumFractionDigits: 2 }) + " " + window.TK.escapeHtml(f) + "</td></tr></table>";
    }
    [amount, from, to, rate].forEach(function (e) { e.addEventListener("input", calc); });
    box.appendChild(window.TK.button("⇄ Swap currencies", "", function () {
      var f = from.value; from.value = to.value; to.value = f;
      var r = parseFloat(rate.value) || 0; if (r) rate.value = (1 / r).toFixed(6);
      calc();
    }));
    calc();
  });
})();

/* Batch 4 — Business: compound interest calculator + break-even calculator. */
"use strict";
(function () {
  registerTool("compound-interest", function (box) {
    var principal = window.TK.input("number", "Starting amount", "1000"); principal.min = 0;
    var rate = window.TK.input("number", "Annual interest rate %", "5"); rate.min = 0; rate.max = 100; rate.step = 0.1;
    var years = window.TK.input("number", "Years", "10"); years.min = 1; years.max = 50;
    var monthly = window.TK.input("number", "Extra monthly contribution", "0"); monthly.min = 0;
    var freq = document.createElement("select"); freq.className = "input";
    [["1", "Annually (once a year)"], ["2", "Semi-annually (twice a year)"], ["4", "Quarterly (4× a year)"], ["12", "Monthly (12× a year)"], ["365", "Daily"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; freq.appendChild(o); });
    freq.value = "12";
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Starting amount", principal)); g.appendChild(window.TK.field("Annual rate %", rate)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Years", years)); g.appendChild(window.TK.field("Monthly contribution", monthly)); box.appendChild(g);
    box.appendChild(window.TK.field("Compounding frequency", freq));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Formula: A = P × (1 + r/n)^(n×t), plus each monthly contribution compounded from the month it is added. This is a maths illustration, not financial advice — real accounts have fees, taxes and rates that change."));
    function calc() {
      var P = parseFloat(principal.value) || 0, r = (parseFloat(rate.value) || 0) / 100;
      var t = Math.max(1, Math.min(50, parseInt(years.value, 10) || 10)), n = parseInt(freq.value, 10) || 12;
      var m = parseFloat(monthly.value) || 0;
      var balance = P, contributed = P, rows = "";
      for (var y = 1; y <= t; y++) {
        var start = balance;
        for (var k = 0; k < 12; k++) {
          balance += m; contributed += m;
          balance *= Math.pow(1 + r / n, n / 12);
        }
        rows += "<tr><td>Year " + y + "</td><td>" + start.toFixed(2) + "</td><td>" + (balance - start).toFixed(2) + "</td><td><b>" + balance.toFixed(2) + "</b></td></tr>";
      }
      var interest = balance - contributed;
      out.innerHTML = "<table>" +
        "<tr><th>Final balance</th><td><b>" + balance.toFixed(2) + "</b></td></tr>" +
        "<tr><th>Total you put in</th><td>" + contributed.toFixed(2) + "</td></tr>" +
        "<tr><th>Interest earned</th><td>" + interest.toFixed(2) + " (" + (contributed ? (interest / contributed * 100).toFixed(1) : "0") + "% of what you put in)</td></tr></table>" +
        "<table style='margin-top:10px'><tr><th>Year</th><th>Start</th><th>Interest that year</th><th>End</th></tr>" + rows + "</table>";
    }
    [principal, rate, years, monthly, freq].forEach(function (e) { e.addEventListener("input", calc); e.addEventListener("change", calc); });
    calc();
  });
  registerTool("breakeven-calculator", function (box) {
    var fixed = window.TK.input("number", "Fixed costs (rent, salaries…)", "5000"); fixed.min = 0;
    var price = window.TK.input("number", "Selling price per unit", "50"); price.min = 0;
    var variable = window.TK.input("number", "Variable cost per unit (materials…)", "30"); variable.min = 0;
    var target = window.TK.input("number", "Target profit (optional)", "0"); target.min = 0;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Fixed costs", fixed)); g.appendChild(window.TK.field("Price per unit", price)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Variable cost per unit", variable)); g.appendChild(window.TK.field("Target profit", target)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Break-even = fixed costs ÷ (price − variable cost). It answers: how many units must I sell before I start making money? It assumes every unit sells at the same price and costs the same to make — real businesses are messier."));
    function calc() {
      var F = parseFloat(fixed.value) || 0, P = parseFloat(price.value) || 0, V = parseFloat(variable.value) || 0, T = parseFloat(target.value) || 0;
      var margin = P - V;
      if (margin <= 0) {
        out.innerHTML = "<p><b>Never breaks even.</b> Your price (" + P.toFixed(2) + ") is not higher than your variable cost (" + V.toFixed(2) + ") — every unit you sell loses " + (V - P).toFixed(2) + ". Raise the price or cut the per-unit cost first.</p>";
        return;
      }
      var units = Math.ceil(F / margin);
      var revenue = units * P;
      var unitsTarget = Math.ceil((F + T) / margin);
      out.innerHTML = "<table>" +
        "<tr><th>Contribution margin per unit</th><td>" + margin.toFixed(2) + " (price " + P.toFixed(2) + " − cost " + V.toFixed(2) + ")</td></tr>" +
        "<tr><th>Break-even units</th><td><b>" + units + " units</b></td></tr>" +
        "<tr><th>Break-even revenue</th><td><b>" + revenue.toFixed(2) + "</b></td></tr>" +
        (T > 0 ? "<tr><th>Units to make " + T.toFixed(2) + " profit</th><td><b>" + unitsTarget + " units</b> (" + (unitsTarget * P).toFixed(2) + " revenue)</td></tr>" : "") +
        "</table>" +
        "<p class='note'>Selling " + units + " units covers the " + F.toFixed(2) + " fixed costs exactly — unit " + (units + 1) + " is the first one that earns profit.</p>";
    }
    [fixed, price, variable, target].forEach(function (e) { e.addEventListener("input", calc); });
    calc();
  });
})();

/* Batch 5 — Business: net-pay estimator (manual rates — NOT real tax law) + freelance rate calculator. */
"use strict";
(function () {
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  registerTool("salary-estimator", function (box) {
    var gross = window.TK.input("number", "e.g. 3000", "3000"); gross.min = 0;
    var period = document.createElement("select"); period.className = "input";
    [["monthly", "Gross amount is monthly"], ["annual", "Gross amount is annual"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; period.appendChild(o); });
    var taxRate = window.TK.input("number", "e.g. 15", "15"); taxRate.min = 0; taxRate.max = 100; taxRate.step = "0.5";
    var deduct = window.TK.input("number", "Fixed deductions (same period)", "0"); deduct.min = 0;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Gross pay", gross)); g.appendChild(window.TK.field("Period", period)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Tax rate (%) — you enter it", taxRate)); g.appendChild(window.TK.field("Other deductions", deduct)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function calc() {
      var gr = parseFloat(gross.value) || 0, tr = Math.max(0, Math.min(100, parseFloat(taxRate.value) || 0)), dd = parseFloat(deduct.value) || 0;
      var monthlyGross = period.value === "annual" ? gr / 12 : gr;
      var monthlyTax = monthlyGross * tr / 100, monthlyNet = monthlyGross - monthlyTax - dd;
      out.innerHTML = "<table>" +
        "<tr><th>Gross (monthly)</th><td>" + money(monthlyGross) + "</td></tr>" +
        "<tr><th>Tax (" + tr + "%)</th><td>− " + money(monthlyTax) + "</td></tr>" +
        "<tr><th>Other deductions</th><td>− " + money(dd) + "</td></tr>" +
        "<tr><th><b>Net pay (monthly)</b></th><td><b>" + money(monthlyNet) + "</b></td></tr>" +
        "<tr><th>Net pay (annual)</th><td>" + money(monthlyNet * 12) + "</td></tr>" +
        "<tr><th>Effective take-home</th><td>" + (monthlyGross > 0 ? Math.round(monthlyNet / monthlyGross * 1000) / 10 + "%" : "—") + "</td></tr></table>";
      out.hidden = false;
    }
    [gross, period, taxRate, deduct].forEach(function (e) { e.addEventListener("input", calc); e.addEventListener("change", calc); });
    box.appendChild(window.TK.button("Calculate net pay", "btn-primary", calc));
    box.appendChild(window.TK.note("This is a rough estimate, NOT real tax law: it applies one flat rate you type in yourself. Real tax has brackets, allowances, social security and local rules — this tool knows none of them. Never use it for a payslip or a contract."));
    calc();
  });
  registerTool("freelance-rate", function (box) {
    var hours = window.TK.input("number", "e.g. 20", "20"); hours.min = 0; hours.step = "0.5";
    var rate = window.TK.input("number", "Hourly rate", "25"); rate.min = 0;
    var expenses = window.TK.input("number", "Expenses (tools, travel…)", "0"); expenses.min = 0;
    var currency = window.TK.input("text", "Currency label", "$");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Hours", hours)); g.appendChild(window.TK.field("Hourly rate", rate)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Expenses", expenses)); g.appendChild(window.TK.field("Currency", currency)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    var sumBox = window.TK.textarea(5, "Project summary"); sumBox.readOnly = true;
    box.appendChild(window.TK.field("Summary (copy it into your quote)", sumBox));
    function calc() {
      var h = parseFloat(hours.value) || 0, r = parseFloat(rate.value) || 0, ex = parseFloat(expenses.value) || 0;
      var cur = currency.value || "$";
      var labour = h * r, total = labour + ex, effective = h > 0 ? total / h : 0;
      out.innerHTML = "<table>" +
        "<tr><th>Labour (" + h + " h × " + cur + money(r) + ")</th><td>" + cur + money(labour) + "</td></tr>" +
        "<tr><th>Expenses</th><td>" + cur + money(ex) + "</td></tr>" +
        "<tr><th><b>Project total</b></th><td><b>" + cur + money(total) + "</b></td></tr>" +
        "<tr><th>Effective hourly (incl. expenses)</th><td>" + cur + money(effective) + "</td></tr>" +
        "<tr><th>Per day (8 h)</th><td>" + cur + money(r * 8) + "</td></tr></table>";
      out.hidden = false;
      sumBox.value = "Project quote\nHours: " + h + " × " + cur + money(r) + " = " + cur + money(labour) + "\nExpenses: " + cur + money(ex) + "\nTotal: " + cur + money(total);
    }
    [hours, rate, expenses, currency].forEach(function (e) { e.addEventListener("input", calc); });
    box.appendChild(window.TK.button("Calculate", "btn-primary", calc));
    box.appendChild(window.TK.button(window.t("copy") + " summary", "", function () { if (sumBox.value) window.TK.copyText(sumBox.value); }));
    box.appendChild(window.TK.note("Expenses are passed through at cost — the tool does not add a margin to them. Add your own margin to the hourly rate if you want one."));
    calc();
  });
})();

/* Batch 6 — Business: mortgage estimator + expense splitter. */
"use strict";
(function () {
  function b6MortgageMonthly(P, annualRate, years) {
    var r = annualRate / 100 / 12, n = years * 12;
    if (r === 0) return P / n;
    return P * r / (1 - Math.pow(1 + r, -n));
  }
  registerTool("mortgage-estimator", function (box) {
    var loan = window.TK.input("number", "Loan amount", "100000"); loan.min = 0;
    var rate = window.TK.input("number", "Annual interest rate (%)", "5"); rate.min = 0; rate.step = 0.1;
    var years = window.TK.input("number", "Term (years)", "30"); years.min = 1; years.max = 50;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Loan amount", loan)); g.appendChild(window.TK.field("Annual rate (%)", rate)); g.appendChild(window.TK.field("Term (years)", years)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("ESTIMATE only — principal and interest, fixed rate, monthly payments. It ignores fees, taxes, insurance and rate changes, so a real lender's figure will differ."));
    function run() {
      var P = parseFloat(loan.value), r = parseFloat(rate.value), y = parseFloat(years.value);
      if (!(P > 0) || isNaN(r) || r < 0 || !(y > 0)) { out.innerHTML = "<p class='note'>Enter a loan amount, a rate of 0% or more, and a term in years.</p>"; out.hidden = false; return; }
      var m = b6MortgageMonthly(P, r, y), n = y * 12, total = m * n, interest = total - P;
      var rows = "", bal = P, rm = r / 100 / 12;
      for (var yr = 1; yr <= Math.min(y, 30); yr++) {
        var intY = 0, prinY = 0;
        for (var mo = 0; mo < 12; mo++) { var ip = bal * rm; intY += ip; prinY += m - ip; bal -= (m - ip); }
        rows += "<tr><td>Year " + yr + "</td><td>" + intY.toFixed(2) + "</td><td>" + prinY.toFixed(2) + "</td><td>" + Math.max(0, bal).toFixed(2) + "</td></tr>";
        if (bal <= 0) break;
      }
      out.innerHTML = "<table>" +
        "<tr><th>Monthly payment</th><td><b>" + m.toFixed(2) + "</b></td></tr>" +
        "<tr><th>Number of payments</th><td>" + n + "</td></tr>" +
        "<tr><th>Total paid</th><td>" + total.toFixed(2) + "</td></tr>" +
        "<tr><th>Total interest</th><td>" + interest.toFixed(2) + "</td></tr></table>" +
        "<table style='margin-top:10px'><tr><th></th><th>Interest that year</th><th>Principal that year</th><th>Balance left</th></tr>" + rows + "</table>";
      out.hidden = false;
    }
    box.appendChild(window.TK.button("Calculate", "btn-primary", run));
    [loan, rate, years].forEach(function (e) { e.addEventListener("input", run); }); run();
  });
  registerTool("expense-splitter", function (box) {
    var total = window.TK.input("number", "Total bill", "120"); total.min = 0; total.step = 0.01;
    var payer = window.TK.input("text", "Who paid? (name)", "Ada");
    var people = window.TK.textarea(3, "Ada\nGrace\nAlan");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Total amount", total)); g.appendChild(window.TK.field("Paid by", payer)); box.appendChild(g);
    box.appendChild(window.TK.field("People (one name per line, including the payer)", people));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Even split only: the total is divided equally among everyone listed. The payer already covered the bill, so everyone else owes the payer their share. Rounding dust (a cent or two) is added to the first person's share."));
    function run() {
      var t = parseFloat(total.value);
      var names = people.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!(t >= 0) || names.length < 2) { out.innerHTML = "<p class='note'>Enter a total of 0 or more and at least two people (one per line).</p>"; out.hidden = false; return; }
      var share = Math.floor(t / names.length * 100) / 100;
      var dust = Math.round((t - share * names.length) * 100) / 100;
      var who = payer.value.trim() || names[0];
      var rows = names.map(function (n, i) {
        var s = share + (i === 0 ? dust : 0);
        var owes = (n === who) ? "— (paid the bill)" : s.toFixed(2) + " → owes " + window.TK.escapeHtml(who);
        return "<tr><td>" + window.TK.escapeHtml(n) + "</td><td>" + s.toFixed(2) + "</td><td>" + owes + "</td></tr>";
      }).join("");
      out.innerHTML = "<p>Total <b>" + t.toFixed(2) + "</b> split between " + names.length + " people — <b>" + share.toFixed(2) + "</b> each" + (dust ? " (plus " + dust.toFixed(2) + " rounding on the first share)" : "") + ".</p>" +
        "<table><tr><th>Person</th><th>Share</th><th>Settlement</th></tr>" + rows + "</table>";
      out.hidden = false;
    }
    box.appendChild(window.TK.button("Split it", "btn-primary", run));
    [total, payer, people].forEach(function (e) { e.addEventListener("input", run); }); run();
  });
})();

/* Batch 7 — Business: rent vs buy estimator + profit margin calculator. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): fixed-rate monthly mortgage payment. */
  function b7MortgageMonthly(P, annualRate, years) {
    var n = years * 12;
    if (annualRate <= 0) return P / n;
    var r = annualRate / 100 / 12;
    return P * r / (1 - Math.pow(1 + r, -n));
  }
  /* Pure helper (also unit-tested): compare total rent vs total buying cost over the same years. */
  function b7RentVsBuy(rent, years, price, downPct, rate) {
    var totalRent = rent * 12 * years;
    var down = price * downPct / 100, loan = price - down;
    var monthly = b7MortgageMonthly(loan, rate, years);
    var totalBuy = down + monthly * 12 * years;
    return { totalRent: totalRent, totalBuy: totalBuy, down: down, monthly: monthly, cheaper: totalRent <= totalBuy ? "rent" : "buy", difference: Math.abs(totalRent - totalBuy) };
  }
  registerTool("rent-vs-buy", function (box) {
    var rent = window.TK.input("number", "Monthly rent", 800); rent.min = 0;
    var years = window.TK.input("number", "Years to compare", 10); years.min = 1; years.max = 40;
    var price = window.TK.input("number", "Home price", 200000); price.min = 0;
    var down = window.TK.input("number", "Down payment (%)", 20); down.min = 0; down.max = 100;
    var rate = window.TK.input("number", "Mortgage rate (% per year)", 5); rate.min = 0;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Monthly rent", rent)); g.appendChild(window.TK.field("Years", years)); g.appendChild(window.TK.field("Home price", price)); box.appendChild(g);
    var g2 = window.TK.el("div", "row3");
    g2.appendChild(window.TK.field("Down payment (%)", down)); g2.appendChild(window.TK.field("Mortgage rate (%)", rate)); box.appendChild(g2);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Simplified estimate with stated assumptions: rent never rises, the mortgage rate never changes, and taxes, insurance, maintenance, fees and any change in the home's value are all ignored. A real decision needs those numbers — this is a starting point, not advice."));
    box.appendChild(window.TK.button("Compare", "btn-primary", function () {
      var r = b7RentVsBuy(parseFloat(rent.value) || 0, parseFloat(years.value) || 0, parseFloat(price.value) || 0, parseFloat(down.value) || 0, parseFloat(rate.value) || 0);
      var money = function (n) { return (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
      out.innerHTML = "<p>Over " + (parseFloat(years.value) || 0) + " year(s):</p>" +
        "<p>Renting costs <b>" + money(r.totalRent) + "</b> in total.</p>" +
        "<p>Buying costs <b>" + money(r.totalBuy) + "</b> in total (down payment " + money(r.down) + " + mortgage " + money(r.monthly) + "/month).</p>" +
        "<p><b>" + (r.cheaper === "rent" ? "Renting" : "Buying") + " is cheaper by " + money(r.difference) + "</b> under these assumptions.</p>" +
        "<p class='note'>Buying also leaves you owning a home at the end; renting leaves you with nothing to sell. That value is not in the numbers above.</p>";
      out.hidden = false;
    }));
  });
  /* Pure helper (also unit-tested): margin and markup from cost and price. */
  function b7ProfitMargin(cost, price) {
    var profit = price - cost;
    return { profit: profit, margin: price > 0 ? profit / price * 100 : null, markup: cost > 0 ? profit / cost * 100 : null };
  }
  registerTool("profit-margin-calculator", function (box) {
    var cost = window.TK.input("number", "Cost per item", 40); cost.min = 0;
    var price = window.TK.input("number", "Selling price per item", 60); price.min = 0;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Cost", cost)); g.appendChild(window.TK.field("Selling price", price)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Margin is profit as a share of the selling price; markup is profit as a share of the cost. They are different numbers for the same sale — do not mix them up in a quote."));
    box.appendChild(window.TK.button("Calculate", "btn-primary", function () {
      var r = b7ProfitMargin(parseFloat(cost.value) || 0, parseFloat(price.value) || 0);
      var pct = function (n) { return n == null ? "—" : n.toFixed(1) + "%"; };
      out.innerHTML = "<p>Profit per item: <b>" + r.profit.toFixed(2) + "</b></p>" +
        "<p>Margin (of price): <b>" + pct(r.margin) + "</b> · Markup (of cost): <b>" + pct(r.markup) + "</b></p>" +
        (r.profit < 0 ? "<p class='note'>You are selling below cost — every sale loses money.</p>" : "");
      out.hidden = false;
    }));
  });
})();

/* Batch 8 — Business: unit price calculator + subscription cost tracker. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): price per 100 units (g/ml) or per 1 unit (pcs). */
  function b8UnitPrice(price, qty, unit) {
    if (!qty || qty <= 0 || price == null || price < 0) return null;
    if (unit === "pcs") return { per: price / qty, label: "per item" };
    return { per: (price / qty) * 100, label: "per 100 " + unit };
  }
  registerTool("unit-price-calculator", function (box) {
    function productCard(title) {
      var name = window.TK.input("text", "Product name", "");
      var price = window.TK.input("number", "Price", "");
      var qty = window.TK.input("number", "Quantity", "");
      var unit = document.createElement("select"); unit.className = "input";
      [["g", "grams (g)"], ["ml", "millilitres (ml)"], ["pcs", "pieces"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; unit.appendChild(o); });
      var card = window.TK.el("div", "card");
      card.appendChild(window.TK.el("h3", "", title));
      card.appendChild(window.TK.field("Name", name));
      card.appendChild(window.TK.field("Price", price));
      card.appendChild(window.TK.field("Quantity", qty));
      card.appendChild(window.TK.field("Unit", unit));
      return { card: card, name: name, price: price, qty: qty, unit: unit };
    }
    var a = productCard("Product A"), b = productCard("Product B");
    var g = window.TK.el("div", "row2"); g.appendChild(a.card); g.appendChild(b.card); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Weights and volumes compare per 100 g / 100 ml; pieces compare per item. Both products must use the same unit type to compare — grams and millilitres are not interchangeable."));
    box.appendChild(window.TK.button("Compare", "btn-primary", function () {
      var pa = parseFloat(a.price.value), qa = parseFloat(a.qty.value);
      var pb = parseFloat(b.price.value), qb = parseFloat(b.qty.value);
      if (a.unit.value !== b.unit.value) { out.innerHTML = "<p class='note'>Pick the same unit for both products (g, ml or pcs).</p>"; out.hidden = false; return; }
      var ua = b8UnitPrice(pa, qa, a.unit.value), ub = b8UnitPrice(pb, qb, b.unit.value);
      if (!ua || !ub) { out.innerHTML = "<p class='note'>Enter a price and a quantity above zero for both products.</p>"; out.hidden = false; return; }
      var cheaper = ua.per < ub.per ? "A" : ub.per < ua.per ? "B" : "tie";
      var cur = function (p) { return p.toFixed(2); };
      out.innerHTML = "<table><tr><th></th><th>" + window.TK.escapeHtml(a.name.value || "Product A") + "</th><th>" + window.TK.escapeHtml(b.name.value || "Product B") + "</th></tr>" +
        "<tr><td>Price " + ua.label + "</td><td><b>" + cur(ua.per) + "</b></td><td><b>" + cur(ub.per) + "</b></td></tr></table>" +
        "<p><b>" + (cheaper === "tie" ? "Both cost the same per unit." : "Product " + cheaper + " is cheaper per unit.") + "</b></p>";
      out.hidden = false;
    }));
  });
  registerTool("subscription-tracker", function (box) {
    var KEY = "tk_subs";
    var subs = [];
    try { subs = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { subs = []; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(subs)); } catch (e) {} }
    var name = window.TK.input("text", "e.g. Streaming", "");
    var cost = window.TK.input("number", "Monthly cost", "");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Subscription", name)); g.appendChild(window.TK.field("Monthly cost", cost)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Saved only in this browser (localStorage) — clearing browser data erases the list. Costs are in whatever currency you type; the tool does no conversion."));
    function draw() {
      var monthly = subs.reduce(function (s, x) { return s + x.cost; }, 0);
      out.innerHTML = subs.length
        ? "<table><tr><th>Subscription</th><th>Monthly</th><th></th></tr>" + subs.map(function (s, i) {
            return "<tr><td>" + window.TK.escapeHtml(s.name) + "</td><td>" + s.cost.toFixed(2) + "</td><td><button class='btn' data-del='" + i + "'>✕</button></td></tr>";
          }).join("") + "</table>" +
          "<p><b>Monthly total: " + monthly.toFixed(2) + "</b> · <b>Yearly total: " + (monthly * 12).toFixed(2) + "</b></p>"
        : "<p class='note'>No subscriptions yet — add your first one above.</p>";
      out.querySelectorAll("[data-del]").forEach(function (btn) {
        btn.addEventListener("click", function () { subs.splice(+btn.getAttribute("data-del"), 1); save(); draw(); });
      });
    }
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("＋ Add subscription", "btn-primary", function () {
      var n = name.value.trim(), c = parseFloat(cost.value);
      if (!n) return window.TK.toast("Enter a subscription name.");
      if (!(c > 0)) return window.TK.toast("Enter a monthly cost above zero.");
      subs.push({ name: n, cost: c });
      name.value = ""; cost.value = "";
      save(); draw();
    }));
    row.appendChild(window.TK.button(window.t("clear"), "", function () { subs = []; save(); draw(); }));
    box.appendChild(row);
    draw();
  });
})();

/* Batch 9 — Business: pay rise calculator + ROI calculator (fully client-side). */
"use strict";
(function () {
  function b9Num(v) { var n = parseFloat(v); return isNaN(n) ? null : n; }
  function b9Money(n) { return (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  registerTool("pay-rise-calculator", function (box) {
    var cur = window.TK.input("number", "Current salary", "3000"); cur.step = "any";
    box.appendChild(window.TK.field("Current salary", cur));
    var period = document.createElement("select"); period.className = "input";
    [["month", "per month"], ["year", "per year"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; period.appendChild(el);
    });
    box.appendChild(window.TK.field("Salary period", period));
    var kind = document.createElement("select"); kind.className = "input";
    [["pct", "Rise as a percentage"], ["amount", "Rise as a fixed amount"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; kind.appendChild(el);
    });
    box.appendChild(window.TK.field("Rise type", kind));
    var rise = window.TK.input("number", "Rise", "5"); rise.step = "any";
    box.appendChild(window.TK.field("Rise", rise));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Gross pay only, before tax, social security and deductions — the new figure is not take-home pay. A percentage rise applies to the salary in the period you picked."));
    function calc() {
      var c = b9Num(cur.value), r = b9Num(rise.value);
      if (c == null || r == null) { out.hidden = true; return; }
      var inc = kind.value === "pct" ? c * r / 100 : r;
      var nw = c + inc;
      var mult = period.value === "month" ? 12 : 1;
      out.innerHTML = "<table>" +
        "<tr><th>Increase</th><td>+" + b9Money(inc) + " / " + (period.value === "month" ? "month" : "year") + "</td></tr>" +
        "<tr><th>New salary</th><td><b>" + b9Money(nw) + " / " + (period.value === "month" ? "month" : "year") + "</b></td></tr>" +
        "<tr><th>New monthly</th><td>" + b9Money(period.value === "month" ? nw : nw / 12) + "</td></tr>" +
        "<tr><th>New yearly</th><td>" + b9Money(nw * mult) + "</td></tr>" +
        "<tr><th>Extra per year</th><td>+" + b9Money(inc * mult) + "</td></tr></table>";
      out.hidden = false;
    }
    [cur, rise].forEach(function (e) { e.addEventListener("input", calc); });
    [period, kind].forEach(function (e) { e.addEventListener("change", calc); });
    calc();
  });
  registerTool("roi-calculator", function (box) {
    var cost = window.TK.input("number", "Total cost / investment", "1000"); cost.step = "any";
    var ret = window.TK.input("number", "Total returned / final value", "1300"); ret.step = "any";
    var years = window.TK.input("number", "Years held (for annualised ROI)", "2"); years.step = "any"; years.min = 0;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Cost", cost));
    g.appendChild(window.TK.field("Final value", ret));
    g.appendChild(window.TK.field("Years held", years));
    box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("ROI = (final value − cost) ÷ cost. The annualised figure assumes the gain compounded evenly over the years held — a simplification, not a market forecast. Fees, tax and inflation are not included, so this is not financial advice."));
    function calc() {
      var c = b9Num(cost.value), f = b9Num(ret.value), y = b9Num(years.value);
      if (c == null || f == null) { out.hidden = true; return; }
      if (c === 0) { out.innerHTML = "<p>ROI is undefined when the cost is zero.</p>"; out.hidden = false; return; }
      var profit = f - c, roi = profit / c * 100;
      var ann = null;
      if (y != null && y > 0 && c > 0 && f > 0) ann = (Math.pow(f / c, 1 / y) - 1) * 100;
      out.innerHTML = "<table>" +
        "<tr><th>Net profit / loss</th><td><b>" + (profit >= 0 ? "+" : "") + b9Money(profit) + "</b></td></tr>" +
        "<tr><th>ROI</th><td><b>" + (roi >= 0 ? "+" : "") + (Math.round(roi * 100) / 100) + "%</b></td></tr>" +
        "<tr><th>Annualised ROI</th><td>" + (ann == null ? "— (needs a positive cost, final value and years held)" : (ann >= 0 ? "+" : "") + (Math.round(ann * 100) / 100) + "% / year") + "</td></tr>" +
        "<tr><th>Verdict</th><td>" + (roi > 0 ? "A gain — you got back more than you put in." : roi < 0 ? "A loss — you got back less than you put in." : "Break-even — you got back exactly what you put in.") + "</td></tr></table>";
      out.hidden = false;
    }
    [cost, ret, years].forEach(function (e) { e.addEventListener("input", calc); });
    calc();
  });
})();
