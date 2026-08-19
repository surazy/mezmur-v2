import { Strings } from '@/constants/strings';

describe('Strings', () => {
  it('should have app name', () => {
    expect(Strings.app.name).toBe('ፈለገ መዝሙራት');
  });

  it('should have all tab titles', () => {
    expect(Strings.tabs.mezmurs).toBeTruthy();
    expect(Strings.tabs.favorites).toBeTruthy();
    expect(Strings.tabs.manage).toBeTruthy();
  });

  it('should format favorites count correctly', () => {
    expect(Strings.favorites.count(5)).toBe('5 favorite mezmurs');
    expect(Strings.favorites.count(0)).toBe('0 favorite mezmurs');
    expect(Strings.favorites.count(1)).toBe('1 favorite mezmurs');
  });

  it('should format category mezmur count correctly', () => {
    expect(Strings.category.mezmurCount(10)).toBe('10 መዝሙራት');
  });

  it('should format selection count correctly', () => {
    expect(Strings.selection.selected(3)).toBe('3 selected');
  });

  it('should format mezmur items count correctly', () => {
    expect(Strings.manage.items(7)).toBe('7 items');
  });

  it('should have all error strings', () => {
    expect(Strings.error.title).toBeTruthy();
    expect(Strings.error.message).toBeTruthy();
    expect(Strings.error.retry).toBeTruthy();
  });

  it('should have all PDF strings', () => {
    expect(Strings.pdf.noSelection).toBeTruthy();
    expect(Strings.pdf.selectToExport).toBeTruthy();
    expect(Strings.pdf.exportError).toBeTruthy();
    expect(Strings.pdf.failedExport).toBeTruthy();
    expect(Strings.pdf.unexpectedError).toBeTruthy();
    expect(Strings.pdf.shareTitle).toBeTruthy();
    expect(Strings.pdf.favoriteCollection).toBeTruthy();
  });

  it('should have all loading strings', () => {
    expect(Strings.loading.mezmurs).toBeTruthy();
  });

  it('should have all search strings', () => {
    expect(Strings.search.placeholder).toBeTruthy();
    expect(Strings.search.recentSearches).toBeTruthy();
    expect(Strings.search.noResults).toBeTruthy();
  });

  it('should have all onboarding strings', () => {
    expect(Strings.onboarding.skip).toBeTruthy();
    expect(Strings.onboarding.next).toBeTruthy();
    expect(Strings.onboarding.getStarted).toBeTruthy();
    expect(Strings.onboarding.previous).toBeTruthy();
  });
});
