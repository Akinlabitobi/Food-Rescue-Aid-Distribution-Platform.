export declare class CreateDonationDto {
    title: string;
    description?: string;
    storageCondition: 'AMBIENT' | 'CHILLED' | 'FROZEN';
    cookedOrPreparedAt: Date;
    expiresAt: Date;
    pickupWindowStart: Date;
    pickupWindowEnd: Date;
    pickupLocation: {
        lat: number;
        lng: number;
    };
    foodSafetyConfirmed: boolean;
}
