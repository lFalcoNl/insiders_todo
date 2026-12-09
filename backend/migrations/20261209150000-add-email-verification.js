'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'email_verified_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'verification_code_hash', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'verification_expires_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'verification_sent_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'verification_attempts', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });
    await queryInterface.sequelize.query(
      'UPDATE users SET email_verified_at = NOW() WHERE email_verified_at IS NULL'
    );
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'verification_attempts');
    await queryInterface.removeColumn('users', 'verification_sent_at');
    await queryInterface.removeColumn('users', 'verification_expires_at');
    await queryInterface.removeColumn('users', 'verification_code_hash');
    await queryInterface.removeColumn('users', 'email_verified_at');
  },
};
