const equipment = [
  {
    id: 1,
    name: 'Lab-SRV-01',
    type: 'Serveur',
    ip_address: '192.0.2.10',
    operating_system: 'Ubuntu Server 24.04',
    location: 'Laboratoire Montréal'
  },
  {
    id: 2,
    name: 'Lab-WS-01',
    type: 'Poste de travail',
    ip_address: '192.0.2.11',
    operating_system: 'Windows 11',
    location: 'Laboratoire Montréal'
  },
  {
    id: 3,
    name: 'Lab-DB-01',
    type: 'Base de données',
    ip_address: '192.0.2.12',
    operating_system: 'Ubuntu Server 24.04',
    location: 'Laboratoire Montréal'
  },
  {
    id: 4,
    name: 'Lab-NET-01',
    type: 'Équipement réseau',
    ip_address: '192.0.2.13',
    operating_system: 'FreeBSD',
    location: 'Laboratoire Montréal'
  },
  {
    id: 5,
    name: 'Lab-APP-01',
    type: 'Serveur applicatif',
    ip_address: '192.0.2.14',
    operating_system: 'Debian 12',
    location: 'Laboratoire Québec'
  },
  {
    id: 6,
    name: 'Lab-WS-02',
    type: 'Poste de travail',
    ip_address: '198.51.100.10',
    operating_system: 'Windows 11',
    location: 'Laboratoire Québec'
  },
  {
    id: 7,
    name: 'Lab-SRV-02',
    type: 'Serveur',
    ip_address: '198.51.100.11',
    operating_system: 'Windows Server 2022',
    location: 'Laboratoire Québec'
  },
  {
    id: 8,
    name: 'Lab-DB-02',
    type: 'Base de données',
    ip_address: '198.51.100.12',
    operating_system: 'Ubuntu Server 24.04',
    location: 'Laboratoire Québec'
  }
];

exports.seed = function (knex) {
  return knex('equipment').insert(equipment).onConflict('id').merge();
};
