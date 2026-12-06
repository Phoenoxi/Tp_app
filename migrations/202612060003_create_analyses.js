const categories = ['network', 'hardware', 'software', 'security', 'database', 'other'];
const priorities = ['low', 'medium', 'high'];
const aiStatuses = ['pending', 'succeeded', 'failed'];
const reviewCases = ['accepted', 'corrected', 'uncertain'];

exports.up = function (knex) {
  return knex.schema.createTable('analyses', (table) => {
    table.increments('id').primary();
    table
      .integer('incident_id')
      .notNullable()
      .references('id')
      .inTable('incidents')
      .onDelete('RESTRICT');
    table.text('performed_at').notNullable().defaultTo(knex.raw('CURRENT_TIMESTAMP'));
    table.enu('initial_category', categories, { useNative: false }).notNullable();
    table.enu('initial_priority', priorities, { useNative: false }).notNullable();
    table.text('initial_justification').notNullable();
    table.text('context_snapshot_json').notNullable();
    table
      .enu('ai_status', aiStatuses, { useNative: false })
      .notNullable()
      .defaultTo('pending');
    table.enu('ai_category', categories, { useNative: false }).nullable();
    table.enu('ai_priority', priorities, { useNative: false }).nullable();
    table.text('ai_causes_json').nullable();
    table.text('ai_checks_json').nullable();
    table.text('ai_justification').nullable();
    table.text('ai_response_json').nullable();
    table.enu('final_category', categories, { useNative: false }).nullable();
    table.enu('final_priority', priorities, { useNative: false }).nullable();
    table.text('final_justification').nullable();
    table.enu('review_case', reviewCases, { useNative: false }).nullable();
    table.index('incident_id', 'analyses_incident_id_index');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('analyses');
};
