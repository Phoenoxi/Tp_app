exports.up = function (knex) {
  return knex.schema.createTable('equipment', (table) => {
    table.increments('id').primary();
    table.text('name').notNullable();
    table.text('type').notNullable();
    table.text('ip_address').notNullable();
    table.text('operating_system').notNullable();
    table.text('location').notNullable();
    table.text('created_at').notNullable().defaultTo(knex.raw('CURRENT_TIMESTAMP'));
    table.text('updated_at').notNullable().defaultTo(knex.raw('CURRENT_TIMESTAMP'));
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('equipment');
};
