const categories = ['network', 'hardware', 'software', 'security', 'database', 'other'];
const priorities = ['low', 'medium', 'high'];
const statuses = ['new', 'investigating', 'resolved'];

exports.up = function (knex) {
  return knex.schema.createTable('incidents', (table) => {
    table.increments('id').primary();
    table
      .integer('equipment_id')
      .notNullable()
      .references('id')
      .inTable('equipment')
      .onDelete('RESTRICT');
    table.text('title').notNullable();
    table.text('description').notNullable();
    table.text('incident_date').notNullable();
    table.enu('category', categories, { useNative: false }).notNullable();
    table.enu('priority', priorities, { useNative: false }).notNullable();
    table.enu('status', statuses, { useNative: false }).notNullable().defaultTo('new');
    table.text('archived_at').nullable();
    table.text('created_at').notNullable().defaultTo(knex.raw('CURRENT_TIMESTAMP'));
    table.text('updated_at').notNullable().defaultTo(knex.raw('CURRENT_TIMESTAMP'));
    table.index('equipment_id', 'incidents_equipment_id_index');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('incidents');
};
