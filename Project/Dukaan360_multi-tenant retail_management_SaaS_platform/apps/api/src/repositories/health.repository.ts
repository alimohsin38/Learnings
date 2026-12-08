export class HealthRepository {
  async getServiceMetadata() {
    return {
      service: 'api',
      healthy: true,
    };
  }
}
