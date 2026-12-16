CREATE INDEX idx_shopping_lists_status_due_date
    ON shopping_lists(completed, due_date);