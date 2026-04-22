function searchWithFor(recipes, query) {
    const results = [];
 
    for (let i = 0; i < recipes.length; i++) {
        const recipe = recipes[i];
        const q = query.toLowerCase();
 
        if (recipe.name.toLowerCase().includes(q)) {
            results.push(recipe);
            continue;
        }
 
        if (recipe.description.toLowerCase().includes(q)) {
            results.push(recipe);
            continue;
        }
 
        let found = false;
        for (let j = 0; j < recipe.ingredients.length; j++) {
            if (recipe.ingredients[j].ingredient.toLowerCase().includes(q)) {
                found = true;
                break;
            }
        }
 
        if (found) {
            results.push(recipe);
        }
    }
 
    return results;
}