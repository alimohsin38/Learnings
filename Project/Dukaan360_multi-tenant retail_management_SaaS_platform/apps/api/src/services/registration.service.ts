export type ApplicantType = 'SHOPKEEPER' | 'SUB_ADMIN';
export type RegistrationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ADDITIONAL_INFORMATION_REQUIRED'
  | 'RESUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export type RegistrationFieldType = 'text' | 'number' | 'email' | 'select' | 'boolean' | 'document' | 'textarea';

export type FormFieldDefinition = {
  id: string;
  name: string;
  label: string;
  type: RegistrationFieldType;
  required: boolean;
  visible: boolean;
  applicantType: ApplicantType | 'ALL';
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
  conditional?: {
    field: string;
    equals: string;
  };
  options?: string[];
  documentType?: string;
};

export type RegistrationFieldInput = {
  id?: string;
  name: string;
  label: string;
  type: RegistrationFieldType;
  required?: boolean;
  visible?: boolean;
  applicantType?: ApplicantType | 'ALL';
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
  conditional?: {
    field: string;
    equals: string;
  };
  options?: string[];
  documentType?: string;
};

export type ReviewNote = {
  id: string;
  actor: string;
  message: string;
  createdAt: string;
};

export type RegistrationPayload = {
  applicantType: ApplicantType;
  businessName?: string;
  ownerName?: string;
  fullName?: string;
  mobile: string;
  email: string;
  businessCategory?: string;
  address?: string;
  state?: string;
  city?: string;
  pin?: string;
  gstRegistrationStatus?: 'REGISTERED' | 'NOT_REGISTERED' | 'NOT_APPLICABLE';
  gstin?: string;
  pan?: string;
  identityType?: 'AADHAAR' | 'PAN' | 'PASSPORT';
  identityValue?: string;
  shopPhoto?: string;
  supportingDocuments?: string[];
  payoutInfo?: Record<string, string>;
  assignedSubAdminId?: string;
  additionalInfo?: Record<string, unknown>;
};

export type ApplicantRegistration = {
  id: string;
  applicantType: ApplicantType;
  status: RegistrationStatus;
  applicantName: string;
  email: string;
  mobile: string;
  payload: RegistrationPayload;
  initialOwnershipPortfolio?: 'SUPER_ADMIN';
  freeTrialStart?: string;
  freeTrialEnd?: string;
  rejectionReason?: string;
  reviewNotes: ReviewNote[];
  createdAt: string;
  updatedAt: string;
};

export type FormDefinition = {
  id: string;
  applicantType: ApplicantType;
  version: number;
  fields: FormFieldDefinition[];
  createdAt: string;
  updatedAt: string;
};

const DEFAULT_FORM_FIELDS: Record<ApplicantType, FormFieldDefinition[]> = {
  SHOPKEEPER: [
    { id: 'businessName', name: 'businessName', label: 'Business name', type: 'text', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'ownerName', name: 'ownerName', label: 'Owner name', type: 'text', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'mobile', name: 'mobile', label: 'Mobile', type: 'text', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'email', name: 'email', label: 'Email', type: 'email', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'businessCategory', name: 'businessCategory', label: 'Business category', type: 'select', required: true, visible: true, applicantType: 'SHOPKEEPER', options: ['Electronics', 'Fashion', 'Groceries', 'Home & Decor', 'Pharmacy'] },
    { id: 'address', name: 'address', label: 'Shop address', type: 'textarea', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'state', name: 'state', label: 'State', type: 'text', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'city', name: 'city', label: 'City', type: 'text', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'pin', name: 'pin', label: 'PIN', type: 'text', required: true, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'gstRegistrationStatus', name: 'gstRegistrationStatus', label: 'GST registration status', type: 'select', required: true, visible: true, applicantType: 'SHOPKEEPER', options: ['REGISTERED', 'NOT_REGISTERED', 'NOT_APPLICABLE'] },
    { id: 'gstin', name: 'gstin', label: 'GSTIN', type: 'text', required: false, visible: true, applicantType: 'SHOPKEEPER', conditional: { field: 'gstRegistrationStatus', equals: 'REGISTERED' } },
    { id: 'pan', name: 'pan', label: 'PAN', type: 'text', required: false, visible: true, applicantType: 'SHOPKEEPER' },
    { id: 'identityType', name: 'identityType', label: 'Identity verification', type: 'select', required: true, visible: true, applicantType: 'SHOPKEEPER', options: ['AADHAAR', 'PAN', 'PASSPORT'] },
    { id: 'shopPhoto', name: 'shopPhoto', label: 'Shop photograph', type: 'document', required: true, visible: true, applicantType: 'SHOPKEEPER', documentType: 'shop-photo' },
    { id: 'supportingDocuments', name: 'supportingDocuments', label: 'Supporting documents', type: 'document', required: true, visible: true, applicantType: 'SHOPKEEPER', documentType: 'supporting-documents' },
  ],
  SUB_ADMIN: [
    { id: 'fullName', name: 'fullName', label: 'Full name', type: 'text', required: true, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'mobile', name: 'mobile', label: 'Mobile', type: 'text', required: true, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'email', name: 'email', label: 'Email', type: 'email', required: true, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'address', name: 'address', label: 'Address', type: 'textarea', required: true, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'state', name: 'state', label: 'State', type: 'text', required: true, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'city', name: 'city', label: 'City', type: 'text', required: true, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'pin', name: 'pin', label: 'PIN', type: 'text', required: true, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'identityType', name: 'identityType', label: 'Identity verification', type: 'select', required: true, visible: true, applicantType: 'SUB_ADMIN', options: ['AADHAAR', 'PAN', 'PASSPORT'] },
    { id: 'pan', name: 'pan', label: 'PAN', type: 'text', required: false, visible: true, applicantType: 'SUB_ADMIN' },
    { id: 'supportingDocuments', name: 'supportingDocuments', label: 'Supporting documents', type: 'document', required: true, visible: true, applicantType: 'SUB_ADMIN', documentType: 'supporting-documents' },
    { id: 'payoutInfo', name: 'payoutInfo', label: 'Payout onboarding', type: 'textarea', required: false, visible: true, applicantType: 'SUB_ADMIN' },
  ],
};

class InMemoryRegistrationRepository {
  private registrations: ApplicantRegistration[] = [];
  private formVersions: FormDefinition[] = [];

  addRegistration(registration: ApplicantRegistration) {
    this.registrations.push(registration);
  }

  findRegistrationById(id: string) {
    return this.registrations.find((registration) => registration.id === id);
  }

  findRegistrationByEmailAndMobile(email: string, mobile: string) {
    return this.registrations.find(
      (registration) => registration.email.toLowerCase() === email.toLowerCase() && registration.mobile === mobile,
    );
  }

  updateRegistration(registration: ApplicantRegistration) {
    const index = this.registrations.findIndex((item) => item.id === registration.id);
    if (index >= 0) {
      this.registrations[index] = registration;
    }
    return registration;
  }

  findAllRegistrations() {
    return [...this.registrations];
  }

  addFormVersion(form: FormDefinition) {
    this.formVersions = this.formVersions.filter((item) => item.applicantType !== form.applicantType);
    this.formVersions.push(form);
  }

  findFormVersion(applicantType: ApplicantType) {
    const forms = [...this.formVersions].reverse();
    return forms.find((form) => form.applicantType === applicantType) ?? {
      id: `${applicantType.toLowerCase()}-default`,
      applicantType,
      version: 1,
      fields: DEFAULT_FORM_FIELDS[applicantType],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

export class RegistrationService {
  constructor(private readonly repository = new InMemoryRegistrationRepository()) {}

  buildDefaultForm(applicantType: ApplicantType) {
    return this.repository.findFormVersion(applicantType);
  }

  createFormVersion(applicantType: ApplicantType, fields: RegistrationFieldInput[] = DEFAULT_FORM_FIELDS[applicantType]) {
    const normalizedFields: FormFieldDefinition[] = fields.map((field, index) => ({
      id: field.id ?? `${field.name}-${index}`,
      name: field.name,
      label: field.label,
      type: field.type,
      required: field.required ?? false,
      visible: field.visible ?? true,
      applicantType: field.applicantType ?? applicantType,
      validation: field.validation,
      conditional: field.conditional,
      options: field.options,
      documentType: field.documentType,
    }));

    const form: FormDefinition = {
      id: `${applicantType.toLowerCase()}-form-v${Date.now()}`,
      applicantType,
      version: this.repository.findFormVersion(applicantType).version + 1,
      fields: normalizedFields,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.repository.addFormVersion(form);
    return form;
  }

  deleteFormField(applicantType: ApplicantType, fieldId: string) {
    const form = this.repository.findFormVersion(applicantType);
    const nextFields = form.fields.filter((field) => field.id !== fieldId);
    if (nextFields.length === form.fields.length) {
      throw new Error('Field not found');
    }

    return this.createFormVersion(applicantType, nextFields);
  }

  getFormFields(applicantType: ApplicantType) {
    return this.repository.findFormVersion(applicantType).fields;
  }

  private normalizeRegistrationPayload(payload: RegistrationPayload): RegistrationPayload {
    const applicantName = payload.businessName ?? payload.ownerName ?? payload.fullName ?? 'Applicant';

    return {
      ...payload,
      applicantType: payload.applicantType,
      applicantName,
      email: payload.email,
      mobile: payload.mobile,
      createdAt: undefined,
      updatedAt: undefined,
    } as RegistrationPayload & { applicantName: string };
  }

  async submitRegistration(payload: RegistrationPayload) {
    const normalized = this.normalizeRegistrationPayload(payload);
    const existing = this.repository.findRegistrationByEmailAndMobile(normalized.email, normalized.mobile);
    if (existing) {
      throw new Error('Duplicate registration');
    }

    const registration: ApplicantRegistration = {
      id: `reg-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      applicantType: normalized.applicantType,
      status: 'SUBMITTED',
      applicantName: normalized.businessName ?? normalized.ownerName ?? normalized.fullName ?? 'Applicant',
      email: normalized.email,
      mobile: normalized.mobile,
      payload: normalized,
      reviewNotes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.repository.addRegistration(registration);
    return registration;
  }

  getRegistration(id: string) {
    return this.repository.findRegistrationById(id);
  }

  listRegistrations() {
    return this.repository.findAllRegistrations();
  }

  approveRegistration(id: string, actorRole: 'SUPER_ADMIN' | 'SUB_ADMIN' = 'SUPER_ADMIN') {
    if (actorRole !== 'SUPER_ADMIN') {
      throw new Error('Only the Super Admin can approve registrations');
    }

    const registration = this.repository.findRegistrationById(id);
    if (!registration) {
      throw new Error('Registration not found');
    }

    const now = new Date();
    const trialStart = now.toISOString();
    const trialEnd = new Date(now.getFullYear(), now.getMonth() + 2, now.getDate()).toISOString();

    const approved: ApplicantRegistration = {
      ...registration,
      status: 'APPROVED',
      initialOwnershipPortfolio: registration.applicantType === 'SHOPKEEPER' ? 'SUPER_ADMIN' : undefined,
      freeTrialStart: registration.applicantType === 'SHOPKEEPER' ? trialStart : undefined,
      freeTrialEnd: registration.applicantType === 'SHOPKEEPER' ? trialEnd : undefined,
      reviewNotes: [
        ...registration.reviewNotes,
        {
          id: `note-${Date.now()}`,
          actor: actorRole,
          message: registration.applicantType === 'SHOPKEEPER'
            ? 'Approved and assigned to the Super Admin portfolio. Trial started.'
            : 'Sub-admin registration approved.',
          createdAt: new Date().toISOString(),
        },
      ],
      updatedAt: new Date().toISOString(),
    };

    return this.repository.updateRegistration(approved);
  }

  rejectRegistration(id: string, reason: string, actorRole: 'SUPER_ADMIN' | 'SUB_ADMIN' = 'SUPER_ADMIN') {
    if (actorRole !== 'SUPER_ADMIN') {
      throw new Error('Only the Super Admin can reject registrations');
    }

    const registration = this.repository.findRegistrationById(id);
    if (!registration) {
      throw new Error('Registration not found');
    }

    const updated: ApplicantRegistration = {
      ...registration,
      status: 'REJECTED',
      rejectionReason: reason,
      reviewNotes: [
        ...registration.reviewNotes,
        {
          id: `note-${Date.now()}`,
          actor: actorRole,
          message: reason,
          createdAt: new Date().toISOString(),
        },
      ],
      updatedAt: new Date().toISOString(),
    };

    return this.repository.updateRegistration(updated);
  }

  requestAdditionalInformation(id: string, message: string, actorRole: 'SUPER_ADMIN' | 'SUB_ADMIN' = 'SUPER_ADMIN') {
    if (actorRole !== 'SUPER_ADMIN') {
      throw new Error('Only the Super Admin can request additional information');
    }

    const registration = this.repository.findRegistrationById(id);
    if (!registration) {
      throw new Error('Registration not found');
    }

    const updated: ApplicantRegistration = {
      ...registration,
      status: 'ADDITIONAL_INFORMATION_REQUIRED',
      reviewNotes: [
        ...registration.reviewNotes,
        {
          id: `note-${Date.now()}`,
          actor: actorRole,
          message,
          createdAt: new Date().toISOString(),
        },
      ],
      updatedAt: new Date().toISOString(),
    };

    return this.repository.updateRegistration(updated);
  }
}

export const registrationService = new RegistrationService();
