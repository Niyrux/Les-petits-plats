const USE_FUNCTIONAL = true;

document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.getElementById("search");
    const tagsContainer = document.getElementById("selected-tags");

    const selectedTags = [];


    searchInput.addEventListener("input", updateRecipes);

    searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            const value = searchInput.value.trim().toLowerCase();
            if (value && !selectedTags.includes(value)) {
                addTag(value);
                searchInput.value = "";
                updateRecipes();
            }
        }
    });

    document.getElementById("ingredient-filter").addEventListener("change", (e) => {
        addFilterTag(e.target.value);
        e.target.value = "";
    });

    document.getElementById("appliance-filter").addEventListener("change", (e) => {
        addFilterTag(e.target.value);
        e.target.value = "";
    });

    document.getElementById("ustensil-filter").addEventListener("change", (e) => {
        addFilterTag(e.target.value);
        e.target.value = "";
    });


    function addFilterTag(value) {
        if (value && !selectedTags.includes(value)) {
            addTag(value);
            updateRecipes();
        }
    }

    function addTag(tag) {
        selectedTags.push(tag);
        createTagElement(tag);
    }

    function createTagElement(tag) {
        const div = document.createElement("div");
        div.className = "bg-yellow-400 px-5 py-3 rounded-lg flex items-center gap-2 text-black";
        const span = document.createElement("span");
        span.textContent = tag;

        const btn = document.createElement("button");
        btn.className = "font-bold";
        btn.textContent = "×";
        btn.setAttribute("aria-label", `Supprimer le tag ${tag}`);
        btn.addEventListener("click", () => removeTag(tag, div));

        div.appendChild(span);
        div.appendChild(btn);
        tagsContainer.appendChild(div);
    }

    function removeTag(tag, element) {
        const index = selectedTags.indexOf(tag);
        if (index !== -1) selectedTags.splice(index, 1);
        element.remove();
        updateRecipes();
    }


    function updateRecipes() {
        const query = searchInput.value.toLowerCase().trim();

        let results;
        if (query.length >= 3) {
            results = USE_FUNCTIONAL
                ? searchWithFunctional(recipes, query)
                : searchWithFor(recipes, query);
        } else {
            results = [...recipes];
        }

        if (selectedTags.length > 0) {
            results = results.filter(recipe =>
                selectedTags.every(tag =>
                    recipe.name.toLowerCase().includes(tag) ||
                    recipe.description.toLowerCase().includes(tag) ||
                    recipe.ingredients.some(i => i.ingredient.toLowerCase().includes(tag)) ||
                    recipe.ustensils.some(u => u.toLowerCase().includes(tag)) ||
                    recipe.appliance.toLowerCase().includes(tag)
                )
            );
        }

        displayRecipes(results);
        updateRecipeCount(results.length);
        updateFilters(results);
    }

    function updateRecipeCount(count) {
        const counter = document.getElementById("recipe-count");
        counter.textContent = `${count} recette${count > 1 ? "s" : ""}`;
    }


  function displayRecipes(recipeList, query = "") {
        const container = document.getElementById("recipes-container");
        container.innerHTML = "";
 
        if (recipeList.length === 0) {
            const msg = document.createElement("p");
            msg.className = "text-gray-500 text-center col-span-full py-12";
            const searchTerm = document.getElementById("search").value.trim();
            msg.textContent = `Aucune recette ne contient "${searchTerm}", vous pouvez chercher "tarte aux pommes", "poisson", etc.`;
            container.appendChild(msg);
            return;
        }
 
        recipeList.forEach(r => {
            container.appendChild(createRecipeCard(r));
        });
    }

    function createRecipeCard(r) {
        const card = document.createElement("div");
        card.className = "bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 w-70";

        const imgWrapper = document.createElement("div");
        imgWrapper.className = "relative";

        const img = document.createElement("img");
        img.src = `assets/${r.image}`;
        img.alt = r.name;
        img.className = "w-full h-44 object-cover";

        const badge = document.createElement("span");
badge.className = "absolute top-5 right-5 bg-[#FFD15B] text-black text-[12px] font-normal leading-none px-4 py-2 rounded-full [font-family:'Manrope']";        badge.textContent = `${r.time} min`;

        imgWrapper.appendChild(img);
        imgWrapper.appendChild(badge);

        const body = document.createElement("div");
        body.className = "p-5";

        const title = document.createElement("h2");
        title.className = "text-[18px] font-normal leading-none [font-family:'Anton'] text-black mb-4 uppercase";
        title.textContent = r.name;

        const recipeLabel = document.createElement("p");
        recipeLabel.className = "text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1";
        recipeLabel.textContent = "Recette";

        const description = document.createElement("p");
        description.className = "[font-family:'Manrope'] text-[14px] font-normal leading-none text-gray-700 mb-5 line-clamp-3";
        description.textContent = r.description;

        const ingredientsLabel = document.createElement("p");
        ingredientsLabel.className = "text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-3";
        ingredientsLabel.textContent = "Ingrédients";

        const grid = document.createElement("div");
        grid.className = "grid grid-cols-2 gap-3";

        r.ingredients.forEach(i => {
            const item = document.createElement("div");

            const name = document.createElement("p");
            name.className = "text-sm font-medium text-gray-800";
            name.textContent = i.ingredient;

            const qty = document.createElement("p");
            qty.className = "text-xs text-gray-400";
            qty.textContent = [i.quantity, i.unit].filter(Boolean).join(" ");

            item.appendChild(name);
            item.appendChild(qty);
            grid.appendChild(item);
        });

        body.appendChild(title);
        body.appendChild(recipeLabel);
        body.appendChild(description);
        body.appendChild(ingredientsLabel);
        body.appendChild(grid);

        card.appendChild(imgWrapper);
        card.appendChild(body);

        return card;
    }


    function updateFilters(currentRecipes) {
        const ingredients = new Set();
        const appliances = new Set();
        const ustensils = new Set();

        currentRecipes.forEach(recipe => {
            recipe.ingredients.forEach(i => ingredients.add(i.ingredient.toLowerCase()));
            appliances.add(recipe.appliance.toLowerCase());
            recipe.ustensils.forEach(u => ustensils.add(u.toLowerCase()));
        });

        selectedTags.forEach(tag => {
            ingredients.delete(tag);
            appliances.delete(tag);
            ustensils.delete(tag);
        });

        fillSelect("ingredient-filter", ingredients);
        fillSelect("appliance-filter", appliances);
        fillSelect("ustensil-filter", ustensils);
    }

    function fillSelect(id, items) {
        const select = document.getElementById(id);

        while (select.options.length > 1) {
            select.remove(1);
        }

[...items].sort((a, b) => a.localeCompare(b, "fr")).forEach(item => {
            const option = document.createElement("option");
            option.value = item;
            option.textContent = item;
            select.appendChild(option);
        });
    }

    updateFilters(recipes);   
    displayRecipes(recipes);
    updateRecipeCount(recipes.length);
});