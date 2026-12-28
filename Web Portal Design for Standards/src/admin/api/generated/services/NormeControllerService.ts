/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { NormeRequest } from '../models/NormeRequest';
import type { NormeResponse } from '../models/NormeResponse';
import type { Pageable } from '../models/Pageable';
import type { PageNormeResponse } from '../models/PageNormeResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class NormeControllerService {
    /**
     * Get norme by id
     * @param id
     * @returns NormeResponse OK
     * @throws ApiError
     */
    public static findById(
        id: number,
    ): CancelablePromise<NormeResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/normes/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Update norme
     * @param id
     * @param requestBody
     * @returns NormeResponse OK
     * @throws ApiError
     */
    public static update(
        id: number,
        requestBody: NormeRequest,
    ): CancelablePromise<NormeResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/normes/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Delete norme
     * @param id
     * @returns any OK
     * @throws ApiError
     */
    public static delete(
        id: number,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/normes/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * List normes with pagination, search and filters
     * @param pageable
     * @param reference
     * @param statutId
     * @param icsLevel1Id
     * @param icsLevel2Id
     * @param icsLevel3Id
     * @returns PageNormeResponse OK
     * @throws ApiError
     */
    public static findAll(
        pageable: Pageable,
        reference?: string,
        statutId?: number,
        icsLevel1Id?: number,
        icsLevel2Id?: number,
        icsLevel3Id?: number,
    ): CancelablePromise<PageNormeResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/normes',
            query: {
                'reference': reference,
                'statutId': statutId,
                'icsLevel1Id': icsLevel1Id,
                'icsLevel2Id': icsLevel2Id,
                'icsLevel3Id': icsLevel3Id,
                'pageable': pageable,
            },
        });
    }
    /**
     * Create norme
     * @param requestBody
     * @returns NormeResponse OK
     * @throws ApiError
     */
    public static create(
        requestBody: NormeRequest,
    ): CancelablePromise<NormeResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/normes',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
