export type RoutedModelClass = 'FAST' | 'REASONING' | 'VISION' | 'CODE' | 'MULTILINGUAL' | 'EMBEDDING';
export interface ModelProvider {
    id: string;
    classes: RoutedModelClass[];
    healthy: boolean;
    priority?: number;
}
export interface ModelRoutePolicy {
    allowedProviders?: string[];
    requiredClass: RoutedModelClass;
    requireHealthy?: boolean;
}
export declare function routeModel(providers: readonly ModelProvider[], policy: ModelRoutePolicy): ModelProvider;
//# sourceMappingURL=model-routing.d.ts.map