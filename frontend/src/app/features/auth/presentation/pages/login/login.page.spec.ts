import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoginPage } from './login.page';
import { AuthState } from '../../state/auth.state';
import { GoogleAuthService } from 'src/app/core/services/google-auth.service';
import { of, throwError } from 'rxjs';
import { IonicModule } from '@ionic/angular';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let authStateMock: any;
  let routerMock: any;
  let googleAuthMock: any;

  beforeEach(async () => {
    authStateMock = {
      isLoading$: of(false),
      error$: of(null),
      clearError: jest.fn(),
      login: jest.fn().mockReturnValue(of({})),
      loginWithGoogle: jest.fn().mockReturnValue(of({})),
      setError: jest.fn()
    };

    routerMock = {
        navigate: jest.fn()
    };

    googleAuthMock = {
        signInWithGoogle: jest.fn().mockResolvedValue('test-token')
    };

    await TestBed.configureTestingModule({
      declarations: [LoginPage],
      imports: [ReactiveFormsModule, IonicModule.forRoot()],
      providers: [
        { provide: AuthState, useValue: authStateMock },
        { provide: Router, useValue: routerMock },
        { provide: GoogleAuthService, useValue: googleAuthMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form with empty fields', () => {
    expect(component.loginForm.get('email')?.value).toBe('');
    expect(component.loginForm.get('password')?.value).toBe('');
  });

  it('should validate email format', () => {
    const email = component.loginForm.get('email');
    email?.setValue('invalid-email');
    expect(email?.valid).toBeFalsy();
    
    email?.setValue('test@example.com');
    expect(email?.valid).toBeTruthy();
  });

  it('should call authState.login on valid form submit', () => {
    component.loginForm.setValue({
        email: 'test@example.com',
        password: 'password123',
        rememberMe: false
    });

    component.onSubmit();

    expect(authStateMock.login).toHaveBeenCalledWith('test@example.com', 'password123');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
  });

  it('should not call authState.login if form is invalid', () => {
    component.loginForm.setValue({
        email: 'invalid-email',
        password: '',
        rememberMe: false
    });

    component.onSubmit();

    expect(authStateMock.login).not.toHaveBeenCalled();
  });

  it('should call googleAuth and authState on google sign in', async () => {
    await component.onGoogleSignIn();

    expect(googleAuthMock.signInWithGoogle).toHaveBeenCalled();
    expect(authStateMock.loginWithGoogle).toHaveBeenCalledWith('test-token');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
  });
});
