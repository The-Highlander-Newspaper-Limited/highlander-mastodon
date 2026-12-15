# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Admin account categories' do
  include_context 'with API authentication', user_fabricator: :admin_user, oauth_scopes: 'admin:read:accounts admin:write:accounts'

  let(:account) { Fabricate(:user).account }
  let(:news) { Fabricate(:category, name: 'News') }
  let(:sports) { Fabricate(:category, name: 'Sports') }
  let(:highlander) { Fabricate(:category, name: 'The Highlander', mandatory_for_readers: true) }

  describe 'GET /api/v1/admin/accounts/:account_id/categories' do
    subject { get "/api/v1/admin/accounts/#{account.id}/categories", headers: headers }

    before { account.categories << [sports, highlander, news] }

    it_behaves_like 'forbidden for wrong scope', 'read:accounts admin:write:accounts'
    it_behaves_like 'forbidden for wrong role', ''

    it "returns the account's categories in display order" do
      subject

      expect(response).to have_http_status(200)
      expect(response.content_type).to start_with('application/json')
      expect(response.parsed_body.pluck('name')).to eq(['The Highlander', 'News', 'Sports'])
      expect(response.parsed_body.first).to eq(
        'id' => highlander.id, 'name' => 'The Highlander', 'mandatory_for_readers' => true
      )
    end

    context 'when the account is remote' do
      let(:account) { Fabricate(:account, domain: 'example.org') }

      it 'returns http not found' do
        subject

        expect(response).to have_http_status(404)
      end
    end

    context 'when the account does not exist' do
      subject { get '/api/v1/admin/accounts/0/categories', headers: headers }

      it 'returns http not found' do
        subject

        expect(response).to have_http_status(404)
      end
    end
  end

  describe 'PUT /api/v1/admin/accounts/:account_id/categories' do
    subject { put "/api/v1/admin/accounts/#{account.id}/categories", headers: headers, params: params }

    let(:params) { { category_ids: [news.id, sports.id] } }

    before { account.categories << highlander }

    it_behaves_like 'forbidden for wrong scope', 'admin:read:accounts write:accounts'
    it_behaves_like 'forbidden for wrong role', ''

    it 'replaces the categories and returns them' do
      subject

      expect(response).to have_http_status(200)
      expect(account.reload.categories).to contain_exactly(news, sports)
      expect(response.parsed_body.pluck('name')).to eq(%w(News Sports))
    end

    it 'logs the change like the admin page does' do
      expect { subject }.to change(Admin::ActionLog, :count).by(1)

      log = Admin::ActionLog.last
      expect(log.action).to eq(:change_categories)
      expect(log.target).to eq(account)
      expect(log.account).to eq(user.account)
    end

    context 'when category_ids is left out' do
      let(:params) { {} }

      it 'returns bad request and changes nothing' do
        subject

        expect(response).to have_http_status(400)
        expect(account.reload.categories).to contain_exactly(highlander)
      end
    end

    context 'when removing all categories' do
      let(:params) { 'category_ids[]=' }

      it 'clears them' do
        subject

        expect(response).to have_http_status(200)
        expect(account.reload.categories).to be_empty
        expect(response.parsed_body).to eq([])
      end
    end

    context 'when a category does not exist' do
      let(:params) { { category_ids: [news.id, 0] } }

      it 'returns unprocessable entity and changes nothing' do
        subject

        expect(response).to have_http_status(422)
        expect(response.parsed_body['error']).to eq(I18n.t('api.account_categories.errors.unknown_category'))
        expect(account.reload.categories).to contain_exactly(highlander)
      end
    end

    context 'when a poster would be left without categories' do
      let(:params) { 'category_ids[]=' }

      before { account.user.update!(role: Fabricate(:user_role, name: 'Poster')) }

      it 'returns unprocessable entity and keeps the categories' do
        subject

        expect(response).to have_http_status(422)
        expect(response.parsed_body['error']).to include('at least one category')
        expect(account.reload.categories).to_not be_empty
      end
    end
  end
end
