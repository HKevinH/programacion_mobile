import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService } from './api.service';
import { environment } from '../../../environments/environment';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ApiService]
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should perform GET requests with correct URL', () => {
    const testData = { name: 'Test Item' };
    const endpoint = '/test';

    service.get(endpoint).subscribe(data => {
      expect(data).toEqual(testData);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
    expect(req.request.method).toBe('GET');
    req.flush(testData);
  });

  it('should perform POST requests with body and correct URL', () => {
    const testData = { id: 1 };
    const body = { name: 'New Item' };
    const endpoint = '/test';

    service.post(endpoint, body).subscribe(data => {
      expect(data).toEqual(testData);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush(testData);
  });

  it('should perform DELETE requests', () => {
    const endpoint = '/test/1';

    service.delete(endpoint).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
