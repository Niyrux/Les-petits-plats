function searchWithFunctional(recipes, query) {
    const q = query.toLowerCase();
 
    return recipes.filter(recipe => {
        if (recipe.name.toLowerCase().includes(q)) return true;
        if (recipe.description.toLowerCase().includes(q)) return true;
        if (recipe.ingredients.some(i => i.ingredient.toLowerCase().includes(q))) return true;
        return false;
    });
}
 