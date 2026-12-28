/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { LookupRequest } from '../models/LookupRequest';
import type { LookupResponse } from '../models/LookupResponse';
import type { Pageable } from '../models/Pageable';
import type { PageLookupResponse } from '../models/PageLookupResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class LookupControllerService {
    /**
     * Get lookup entry by id
     * @param type
     * @param id
     * @returns LookupResponse OK
     * @throws ApiError
     */
    public static findById1(
        type: 'STATUT' | 'DOCUMENT_TYPE' | 'COLLECTION' | 'INDUSTRIAL_BRANCH' | 'PRODUCT_FAMILY' | 'SUB_FAMILY' | 'FILTER1' | 'ICS_LEVEL1' | 'ICS_LEVEL2' | 'ICS_LEVEL3',
        id: number,
    ): CancelablePromise<LookupResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/lookups/{type}/{id}',
            path: {
                'type': type,
                'id': id,
            },
        });
    }
    /**
     * Update lookup entry
     * @param type
     * @param id
     * @param requestBody
     * @returns LookupResponse OK
     * @throws ApiError
     */
    public static update1(
        type: 'STATUT' | 'DOCUMENT_TYPE' | 'COLLECTION' | 'INDUSTRIAL_BRANCH' | 'PRODUCT_FAMILY' | 'SUB_FAMILY' | 'FILTER1' | 'ICS_LEVEL1' | 'ICS_LEVEL2' | 'ICS_LEVEL3',
        id: number,
        requestBody: LookupRequest,
    ): CancelablePromise<LookupResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/lookups/{type}/{id}',
            path: {
                'type': type,
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Delete lookup entry
     * @param type
     * @param id
     * @returns any OK
     * @throws ApiError
     */
    public static delete1(
        type: 'STATUT' | 'DOCUMENT_TYPE' | 'COLLECTION' | 'INDUSTRIAL_BRANCH' | 'PRODUCT_FAMILY' | 'SUB_FAMILY' | 'FILTER1' | 'ICS_LEVEL1' | 'ICS_LEVEL2' | 'ICS_LEVEL3',
        id: number,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/lookups/{type}/{id}',
            path: {
                'type': type,
                'id': id,
            },
        });
    }
    /**
     * List lookup entries by type
     * @param type
     * @param pageable
     * @returns PageLookupResponse OK
     * @throws ApiError
     */
    public static findAll1(
        type: 'STATUT' | 'DOCUMENT_TYPE' | 'COLLECTION' | 'INDUSTRIAL_BRANCH' | 'PRODUCT_FAMILY' | 'SUB_FAMILY' | 'FILTER1' | 'ICS_LEVEL1' | 'ICS_LEVEL2' | 'ICS_LEVEL3',
        pageable: Pageable,
    ): CancelablePromise<PageLookupResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/lookups/{type}',
            path: {
                'type': type,
            },
            query: {
                'pageable': pageable,
            },
        });
    }
    /**
     * Create lookup entry
     * @param type
     * @param requestBody
     * @returns LookupResponse OK
     * @throws ApiError
     */
    public static create1(
        type: 'STATUT' | 'DOCUMENT_TYPE' | 'COLLECTION' | 'INDUSTRIAL_BRANCH' | 'PRODUCT_FAMILY' | 'SUB_FAMILY' | 'FILTER1' | 'ICS_LEVEL1' | 'ICS_LEVEL2' | 'ICS_LEVEL3',
        requestBody: LookupRequest,
    ): CancelablePromise<LookupResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/lookups/{type}',
            path: {
                'type': type,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
