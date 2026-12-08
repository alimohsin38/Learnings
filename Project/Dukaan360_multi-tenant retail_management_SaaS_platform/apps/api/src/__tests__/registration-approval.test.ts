import { describe, expect, it } from 'vitest';
import { RegistrationService } from '../services/registration.service.js';

describe('registration approval module', () => {
  it('prevents duplicate shopkeeper registration submissions', async () => {
    const service = new RegistrationService();

    await service.submitRegistration({
      applicantType: 'SHOPKEEPER',
      businessName: 'Northwind Retail',
      ownerName: 'Aisha Khan',
      mobile: '+919999999999',
      email: 'aisha@example.com',
      businessCategory: 'Electronics',
      address: 'MG Road',
      state: 'Karnataka',
      city: 'Bengaluru',
      pin: '560001',
      gstRegistrationStatus: 'REGISTERED',
      gstin: '29ABCDE1234F1Z5',
      identityType: 'AADHAAR',
    });

    await expect(
      service.submitRegistration({
        applicantType: 'SHOPKEEPER',
        businessName: 'Northwind Retail 2',
        ownerName: 'Aisha Khan',
        mobile: '+919999999999',
        email: 'aisha@example.com',
        businessCategory: 'Electronics',
        address: 'MG Road',
        state: 'Karnataka',
        city: 'Bengaluru',
        pin: '560001',
        gstRegistrationStatus: 'REGISTERED',
        gstin: '29ABCDE1234F1Z5',
        identityType: 'AADHAAR',
      }),
    ).rejects.toThrow('Duplicate registration');
  });

  it('approves a shop registration and assigns initial ownership to the Super Admin portfolio', async () => {
    const service = new RegistrationService();

    const registration = await service.submitRegistration({
      applicantType: 'SHOPKEEPER',
      businessName: 'Bluebird Mart',
      ownerName: 'Rohan Mehta',
      mobile: '+919900000001',
      email: 'rohan@example.com',
      businessCategory: 'Groceries',
      address: 'Indiranagar',
      state: 'Karnataka',
      city: 'Bengaluru',
      pin: '560038',
      gstRegistrationStatus: 'NOT_APPLICABLE',
      identityType: 'PAN',
    });

    const approved = await service.approveRegistration(registration.id, 'SUPER_ADMIN');

    expect(approved.status).toBe('APPROVED');
    expect(approved.initialOwnershipPortfolio).toBe('SUPER_ADMIN');
    expect(approved.freeTrialStart).toBeTruthy();
    expect(approved.freeTrialEnd).toBeTruthy();
  });

  it('rejects a registration and records the rejection reason', async () => {
    const service = new RegistrationService();

    const registration = await service.submitRegistration({
      applicantType: 'SUB_ADMIN',
      fullName: 'Nina James',
      mobile: '+919900000002',
      email: 'nina@example.com',
      address: 'Koramangala',
      state: 'Karnataka',
      city: 'Bengaluru',
      pin: '560034',
      identityType: 'AADHAAR',
    });

    const rejected = await service.rejectRegistration(registration.id, 'Documents are incomplete.', 'SUPER_ADMIN');

    expect(rejected.status).toBe('REJECTED');
    expect(rejected.rejectionReason).toBe('Documents are incomplete.');
  });

  it('requests more information when the reviewer needs clarification', async () => {
    const service = new RegistrationService();

    const registration = await service.submitRegistration({
      applicantType: 'SHOPKEEPER',
      businessName: 'Orbit Bazaar',
      ownerName: 'Sana Iqbal',
      mobile: '+919900000003',
      email: 'sana@example.com',
      businessCategory: 'Fashion',
      address: 'HSR Layout',
      state: 'Karnataka',
      city: 'Bengaluru',
      pin: '560102',
      gstRegistrationStatus: 'REGISTERED',
      gstin: '29ABCDEF1234F1Z9',
      identityType: 'AADHAAR',
    });

    const updated = await service.requestAdditionalInformation(
      registration.id,
      'Please upload a clear shop front photograph and GST proof.',
      'SUPER_ADMIN',
    );

    expect(updated.status).toBe('ADDITIONAL_INFORMATION_REQUIRED');
    expect(updated.reviewNotes.at(-1)?.message).toContain('shop front photograph');
  });
});
