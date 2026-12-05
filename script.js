
const search = document.getElementById("search");
const priceFilter = document.getElementById("priceFilter");
const sort = document.getElementById("sort");
const grid = document.getElementById("products");
if (grid) {
    const products = Array.from(grid.querySelectorAll(".product"));
    function filterProducts() {
        let shown = 0;
        const keyword = search.value.toLowerCase().trim();
        const maxPrice = Number(priceFilter.value);
        let ordered = products.slice();
        if (sort.value === "low") ordered.sort((a,b) => Number(a.dataset.price)-Number(b.dataset.price));
        if (sort.value === "high") ordered.sort((a,b) => Number(b.dataset.price)-Number(a.dataset.price));
        if (sort.value === "az") ordered.sort((a,b) => a.querySelector("h3").textContent.localeCompare(b.querySelector("h3").textContent));
        for (let card of ordered) {
            const text = card.querySelector("h3").textContent + " " + card.querySelector("p").textContent;
            const matches = text.toLowerCase().includes(keyword) && Number(card.dataset.price) <= maxPrice;
            card.hidden = !matches;
            grid.appendChild(card);
            if (matches) shown++;
        }
        document.getElementById("count").textContent = shown + " products found";
        document.getElementById("empty").hidden = shown !== 0;
    }
    search.addEventListener("input", filterProducts);
    priceFilter.addEventListener("change", filterProducts);
    sort.addEventListener("change", filterProducts);
    filterProducts();
}

const budgetForm = document.getElementById("budgetForm");
const peso = value => "₱" + value.toLocaleString("en-PH", {minimumFractionDigits:2});
if (budgetForm) {
    function calculate() {
        if (!budgetForm.checkValidity()) {
            document.getElementById("total").textContent = "—";
            document.getElementById("balance").textContent = "Enter a valid budget and whole quantities from 0 to 20.";
            return;
        }
        let total = 0;
        for (let item of budgetForm.querySelectorAll(".quantity")) {
            total += Number(item.value) * Number(item.dataset.price);
        }
        const budget = Number(document.getElementById("budget").value);
        document.getElementById("total").textContent = peso(total);
        document.getElementById("balance").textContent = budget >= total ? peso(budget-total) + " remaining" : peso(total-budget) + " over budget";
    }
    budgetForm.addEventListener("input", calculate);
    budgetForm.addEventListener("submit", event => {event.preventDefault(); calculate();});
    budgetForm.addEventListener("reset", () => setTimeout(calculate,0));
    calculate();
}

const contact = document.getElementById("contactForm");
if (contact) {
    contact.addEventListener("submit", function(event) {
        event.preventDefault();
        const note = document.getElementById("confirmation");
        contact.classList.add("was-validated");
        if (!contact.checkValidity()) {note.hidden = true; return;}
        note.hidden = false;
        contact.reset();
        contact.classList.remove("was-validated");
    });
}
